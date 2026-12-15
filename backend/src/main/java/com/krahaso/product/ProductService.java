package com.krahaso.product;

import com.krahaso.price.PriceHistoryRepository;
import com.krahaso.product.dto.CatalogStatsDto;
import com.krahaso.product.dto.GroupedProductDto;
import com.krahaso.product.dto.PricePointDto;
import com.krahaso.product.dto.ProductDetailDto;
import com.krahaso.product.dto.ProductOfferDto;
import com.krahaso.product.dto.ProductSummaryDto;
import jakarta.persistence.criteria.Predicate;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

@Service
@Transactional(readOnly = true)
public class ProductService {

    /** Grouped category lists are reused for a minute so tab switches do not regroup the catalog. */
    private static final long GROUPED_CACHE_TTL_MS = 60_000;

    private static final long VOCABULARY_TTL_MS = 10 * 60_000;
    private static final int SEARCH_PRODUCT_LIMIT = 300;
    private static final int SEARCH_CARD_LIMIT = 96;

    private volatile Map<String, Integer> vocabulary;
    private volatile Instant vocabularyExpiresAt = Instant.EPOCH;

    private final ProductRepository productRepository;
    private final PriceHistoryRepository priceHistoryRepository;
    private final CacheManager cacheManager;

    public ProductService(ProductRepository productRepository,
                          PriceHistoryRepository priceHistoryRepository,
                          CacheManager cacheManager) {
        this.productRepository = productRepository;
        this.priceHistoryRepository = priceHistoryRepository;
        this.cacheManager = cacheManager;
    }

    public Page<ProductSummaryDto> findProducts(String categorySlug,
                                                BigDecimal minPrice,
                                                BigDecimal maxPrice,
                                                Boolean inStock,
                                                String sort,
                                                int page,
                                                int size) {
        return productRepository.findAll(buildSpec(categorySlug, minPrice, maxPrice, inStock),
                        PageRequest.of(page, size, sortOrder(sort)))
                .map(ProductSummaryDto::from);
    }

    /**
     * One card per product across retailers: listings that share the same
     * match_key are candidates, then split further when category / specs
     * checks disagree. Only products with 2+ in-stock stores are returned.
     * Offers are in-stock only, sorted cheapest-first.
     */
    public Page<GroupedProductDto> findGrouped(String categorySlug,
                                               BigDecimal minPrice,
                                               BigDecimal maxPrice,
                                               Boolean inStock,
                                               String sort,
                                               int page,
                                               int size) {
        String cacheKey = groupedCacheKey(categorySlug, minPrice, maxPrice, inStock, sort);
        Cache cache = cacheManager.getCache("groupedCatalog");
        long now = System.currentTimeMillis();
        if (cache != null) {
            Cache.ValueWrapper wrapper = cache.get(cacheKey);
            if (wrapper != null
                    && wrapper.get() instanceof GroupedCacheEntry entry
                    && entry.expiresAt() > now) {
                return page(entry.items(), page, size);
            }
        }

        List<Product> listings = productRepository.findAll(
                buildSpec(categorySlug, null, null, inStock),
                Sort.by(Sort.Direction.ASC, "currentPrice"));

        Map<String, List<Product>> byKey = new LinkedHashMap<>();
        for (Product product : listings) {
            String key = product.getMatchKey();
            if (key == null || key.isBlank() || key.startsWith("weak ")) {
                // Weak keys are not safe to cross-match — keep each listing alone
                key = "id:" + product.getId();
            }
            byKey.computeIfAbsent(key, ignored -> new ArrayList<>()).add(product);
        }

        List<CatalogMerchandising.Card> ranked = new ArrayList<>();
        for (List<Product> bucket : byKey.values()) {
            for (List<Product> cluster : ProductMatching.partitionCompatible(bucket)) {
                GroupedProductDto card = toGrouped(cluster);
                // Need 2+ in-stock retailers — nothing to compare otherwise
                if (card == null || card.offerCount() < 2) {
                    continue;
                }
                ranked.add(new CatalogMerchandising.Card(card, newestAdded(cluster)));
            }
        }

        ranked.removeIf(card -> {
            BigDecimal price = card.product().lowestPrice();
            if (minPrice != null && price.compareTo(minPrice) < 0) return true;
            if (maxPrice != null && price.compareTo(maxPrice) > 0) return true;
            return false;
        });

        List<GroupedProductDto> grouped = homeBrowse(categorySlug, sort)
                ? CatalogMerchandising.arrange(ranked)
                : ranked.stream()
                        .map(CatalogMerchandising.Card::product)
                        .sorted(groupedComparator(sort))
                        .toList();
        if (gamingBrowse(categorySlug, sort)) {
            grouped = CatalogMerchandising.withGamingGear(grouped);
        }

        if (cache != null) {
            cache.put(cacheKey, new GroupedCacheEntry(now + GROUPED_CACHE_TTL_MS, grouped));
        }
        return page(grouped, page, size);
    }

    private static Page<GroupedProductDto> page(List<GroupedProductDto> grouped, int page, int size) {
        int from = Math.min(page * size, grouped.size());
        int to = Math.min(from + size, grouped.size());
        return new PageImpl<>(grouped.subList(from, to), PageRequest.of(page, size), grouped.size());
    }

    private static String groupedCacheKey(String categorySlug,
                                          BigDecimal minPrice,
                                          BigDecimal maxPrice,
                                          Boolean inStock,
                                          String sort) {
        return String.join("|",
                categorySlug == null ? "" : categorySlug,
                minPrice == null ? "" : minPrice.toPlainString(),
                maxPrice == null ? "" : maxPrice.toPlainString(),
                inStock == null ? "" : inStock.toString(),
                sort == null ? "" : sort);
    }

    private record GroupedCacheEntry(long expiresAt, List<GroupedProductDto> items) implements Serializable {
    }

    /**
     * Builds a comparison card from in-stock retailer offers only.
     * Out-of-stock listings are excluded from comparison and from the catalog.
     */
    private GroupedProductDto toGrouped(List<Product> listings) {
        List<Product> inStock = listings.stream().filter(Product::isInStock).toList();
        List<Product> offers = PriceSanity.withoutImplausibleLows(
                ProductMatching.dedupeByProvider(inStock).stream()
                        .sorted(Comparator.comparing(Product::getCurrentPrice))
                        .toList());
        if (offers.isEmpty()) {
            return null;
        }

        Product cheapest = offers.getFirst();
        Product display = pickDisplayProduct(offers, cheapest);

        List<ProductOfferDto> offerDtos = offers.stream()
                .map(p -> new ProductOfferDto(
                        p.getId(),
                        p.getProvider().getName(),
                        p.getProvider().getSlug(),
                        p.getCurrentPrice(),
                        p.getCurrency(),
                        p.isInStock(),
                        p.getProductUrl(),
                        p.getImageUrl()))
                .toList();

        String key;
        if (offers.size() > 1 && cheapest.getMatchKey() != null
                && !cheapest.getMatchKey().isBlank()
                && !cheapest.getMatchKey().startsWith("weak ")) {
            key = cheapest.getMatchKey();
        } else {
            key = "id:" + cheapest.getId();
        }

        return new GroupedProductDto(
                key,
                display.getName(),
                display.getBrand(),
                display.getImageUrl(),
                display.getCategory().getSlug(),
                cheapest.getCurrentPrice(),
                cheapest.getCurrency(),
                offerDtos.size(),
                offerDtos);
    }

    /**
     * Prefer images from CDNs that allow hotlinking (Gjirafa, Buton, Aztech).
     * Neptun blocks requests that send a localhost Referer, so use it last.
     */
    private Product pickDisplayProduct(List<Product> offers, Product fallback) {
        return offers.stream()
                .filter(p -> p.getImageUrl() != null && !p.getImageUrl().isBlank())
                .min(Comparator.comparingInt(p -> imagePriority(p.getProvider().getSlug())))
                .orElse(fallback);
    }

    private static int imagePriority(String providerSlug) {
        return switch (providerSlug == null ? "" : providerSlug) {
            case "gjirafa50" -> 0;
            case "buton" -> 1;
            case "75mall" -> 2;
            case "aztech" -> 3;
            case "foleja" -> 4;
            case "startech24" -> 4;
            case "neptun" -> 9;
            default -> 5;
        };
    }

    /** Gaming category default. Price sorts stay a strict price order. */
    private static boolean gamingBrowse(String categorySlug, String sort) {
        if (categorySlug == null || !"gaming".equalsIgnoreCase(categorySlug.trim())) {
            return false;
        }
        if (sort == null || sort.isBlank()) {
            return true;
        }
        return "best".equalsIgnoreCase(sort.trim());
    }

    /** Home grid only. A category page stays in the requested price or match order. */
    private static boolean homeBrowse(String categorySlug, String sort) {
        if (categorySlug != null && !categorySlug.isBlank()) {
            return false;
        }
        if (sort == null || sort.isBlank()) {
            return true;
        }
        return "best".equalsIgnoreCase(sort.trim());
    }

    private static Instant newestAdded(List<Product> listings) {
        return listings.stream()
                .filter(Product::isInStock)
                .map(Product::getCreatedAt)
                .filter(Objects::nonNull)
                .max(Comparator.naturalOrder())
                .orElse(Instant.EPOCH);
    }

    private Comparator<GroupedProductDto> groupedComparator(String sort) {
        Comparator<GroupedProductDto> byStores =
                Comparator.comparingInt(GroupedProductDto::offerCount).reversed();
        Comparator<GroupedProductDto> byPrice = Comparator.comparing(GroupedProductDto::lowestPrice);
        Comparator<GroupedProductDto> bySavings = Comparator.comparing(
                ProductService::savings, Comparator.reverseOrder());
        return switch (sort == null ? "" : sort) {
            case "price_desc" -> byPrice.reversed();
            case "price_asc" -> byPrice;
            case "newest" -> Comparator.comparing(GroupedProductDto::name, Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
            // Category default: largest gap between the cheapest and dearest in-stock offer.
            case "best", "" -> bySavings.thenComparing(byStores).thenComparing(byPrice);
            default -> bySavings.thenComparing(byStores).thenComparing(byPrice);
        };
    }

    /** Euros between the highest and lowest in-stock offer. Offers are stored cheapest-first. */
    private static BigDecimal savings(GroupedProductDto card) {
        List<ProductOfferDto> offers = card.offers();
        if (offers == null || offers.size() < 2) {
            return BigDecimal.ZERO;
        }
        BigDecimal low = null;
        BigDecimal high = null;
        for (ProductOfferDto offer : offers) {
            BigDecimal price = offer.price();
            if (price == null) {
                continue;
            }
            if (low == null || price.compareTo(low) < 0) {
                low = price;
            }
            if (high == null || price.compareTo(high) > 0) {
                high = price;
            }
        }
        if (low == null || high == null) {
            return BigDecimal.ZERO;
        }
        return high.subtract(low);
    }

    private Specification<Product> buildSpec(String categorySlug,
                                             BigDecimal minPrice,
                                             BigDecimal maxPrice,
                                             Boolean inStock) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            // Hide tiny accessories / spare parts that land in main category buckets
            predicates.add(cb.greaterThanOrEqualTo(root.get("currentPrice"), BigDecimal.valueOf(50)));
            String junkPattern = "%(aksesor|accessor|kabllo|kabell|cable|mbeshtjellese|screen protector|mbrojt|"
                    + "karikues|charger|adapter|case|cover|maus|mouse|çantë|cante|bateri|battery|"
                    + "ftohës|ftohes|cooling pad|bravë|brave|lock|stand|mbajtëse|mbajtese)%";
            predicates.add(cb.not(cb.like(cb.lower(root.get("name")), junkPattern)));
            predicates.add(cb.not(cb.like(cb.lower(cb.coalesce(root.get("brand"), "")), "aksesor%")));
            // Hide seed / demo rows from the live catalog
            predicates.add(cb.notEqual(root.get("provider").get("slug"), "demo"));
            if (categorySlug != null && !categorySlug.isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), categorySlug));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("currentPrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("currentPrice"), maxPrice));
            }
            if (inStock != null) {
                predicates.add(cb.equal(root.get("inStock"), inStock));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Sort sortOrder(String sort) {
        return switch (sort == null ? "" : sort) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "currentPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "currentPrice");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    public List<ProductSummaryDto> search(String query) {
        return rankedProducts(query).stream()
                .map(ProductSummaryDto::from)
                .toList();
    }

    public List<GroupedProductDto> searchGrouped(String query) {
        ProductSearch.Parsed parsed = parsedQuery(query);
        if (parsed.isEmpty()) {
            return List.of();
        }
        Map<Long, Integer> scores = new HashMap<>();
        List<Product> ranked = rankedProducts(parsed, scores);
        if (ranked.isEmpty()) {
            return List.of();
        }

        Set<Long> seen = new HashSet<>();
        Set<String> expandedKeys = new HashSet<>();
        List<Product> expanded = new ArrayList<>();
        for (Product product : ranked) {
            if (seen.add(product.getId())) {
                expanded.add(product);
            }
            String matchKey = product.getMatchKey();
            if (matchKey == null || matchKey.isBlank() || matchKey.startsWith("weak ")
                    || !expandedKeys.add(matchKey)) {
                continue;
            }
            for (Product sibling : productRepository.findByMatchKey(matchKey)) {
                if (sibling.getCurrentPrice().compareTo(BigDecimal.valueOf(50)) < 0) {
                    continue;
                }
                if (seen.add(sibling.getId())) {
                    scores.putIfAbsent(sibling.getId(), scores.getOrDefault(product.getId(), 0));
                    expanded.add(sibling);
                }
            }
        }

        Map<String, List<Product>> byKey = new LinkedHashMap<>();
        for (Product product : expanded) {
            String key = product.getMatchKey();
            if (key == null || key.isBlank() || key.startsWith("weak ")) {
                key = "id:" + product.getId();
            }
            byKey.computeIfAbsent(key, ignored -> new ArrayList<>()).add(product);
        }
        List<GroupedProductDto> grouped = new ArrayList<>();
        List<Integer> groupScores = new ArrayList<>();
        for (List<Product> bucket : byKey.values()) {
            for (List<Product> cluster : ProductMatching.partitionCompatible(bucket)) {
                GroupedProductDto card = toGrouped(cluster);
                // Same rule as the catalog: a card needs two in-stock stores to compare
                if (card == null || card.offerCount() < 2) {
                    continue;
                }
                int best = cluster.stream()
                        .mapToInt(product -> scores.getOrDefault(product.getId(), 0))
                        .max()
                        .orElse(0);
                if (best <= 0) {
                    continue;
                }
                grouped.add(card);
                groupScores.add(best);
            }
        }
        List<Integer> order = new ArrayList<>();
        for (int i = 0; i < grouped.size(); i++) {
            order.add(i);
        }
        order.sort(Comparator
                .comparingInt((Integer i) -> groupScores.get(i)).reversed()
                .thenComparing(Comparator.comparingInt((Integer i) -> grouped.get(i).offerCount()).reversed())
                .thenComparing(i -> grouped.get(i).lowestPrice()));
        List<GroupedProductDto> sorted = new ArrayList<>();
        for (int i = 0; i < order.size() && sorted.size() < SEARCH_CARD_LIMIT; i++) {
            sorted.add(grouped.get(order.get(i)));
        }
        return sorted;
    }

    private List<Product> rankedProducts(String query) {
        return rankedProducts(parsedQuery(query), new HashMap<>());
    }

    private ProductSearch.Parsed parsedQuery(String query) {
        return ProductSearch.correct(ProductSearch.parse(query), titleVocabulary());
    }

    /** Title words for typo correction, rebuilt at most every ten minutes. */
    private Map<String, Integer> titleVocabulary() {
        Map<String, Integer> cached = vocabulary;
        if (cached != null && Instant.now().isBefore(vocabularyExpiresAt)) {
            return cached;
        }
        Map<String, Integer> fresh = productRepository.titleVocabulary();
        vocabulary = fresh;
        vocabularyExpiresAt = Instant.now().plusMillis(VOCABULARY_TTL_MS);
        return fresh;
    }

    private List<Product> rankedProducts(ProductSearch.Parsed parsed, Map<Long, Integer> scores) {
        if (parsed.isEmpty()) {
            return List.of();
        }
        List<ProductRepositoryCustom.SearchGroup> groups = parsed.terms().stream()
                .map(term -> new ProductRepositoryCustom.SearchGroup(
                        ProductSearch.patterns(term), term.categories()))
                .toList();
        List<Long> ids = productRepository.searchCandidateIds(groups, true);
        if (ids.size() < 12 && groups.size() > 1) {
            Set<Long> merged = new HashSet<>(ids);
            merged.addAll(productRepository.searchCandidateIds(groups, false));
            ids = new ArrayList<>(merged);
        }
        if (ids.isEmpty()) {
            return List.of();
        }
        List<Product> matched = new ArrayList<>();
        for (Product product : productRepository.findAllById(ids)) {
            int score = ProductSearch.score(product.getName(), product.getBrand(),
                    product.getCategory() == null ? null : product.getCategory().getSlug(), parsed);
            if (score <= 0) {
                continue;
            }
            scores.put(product.getId(), score);
            matched.add(product);
        }
        matched.sort(Comparator
                .comparingInt((Product product) -> scores.get(product.getId())).reversed()
                .thenComparing(Product::getCurrentPrice));
        if (matched.size() > SEARCH_PRODUCT_LIMIT) {
            return new ArrayList<>(matched.subList(0, SEARCH_PRODUCT_LIMIT));
        }
        return matched;
    }

    @Cacheable(value = "productDetail", key = "#id")
    public ProductDetailDto findById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produkti nuk u gjet"));
        List<PricePointDto> history = priceHistoryRepository.findByProductIdOrderByScrapedAtAsc(id).stream()
                .map(PricePointDto::from)
                .toList();

        List<Product> siblings;
        String matchKey = product.getMatchKey();
        if (matchKey == null || matchKey.isBlank() || matchKey.startsWith("weak ")) {
            siblings = List.of(product);
        } else {
            // Same clustering as list cards: every listing shown must agree with every other one
            siblings = ProductMatching.partitionCompatible(productRepository.findByMatchKey(matchKey)).stream()
                    .filter(cluster -> cluster.stream().anyMatch(s -> s.getId().equals(product.getId())))
                    .findFirst()
                    .orElse(List.of(product));
        }
        if (siblings.isEmpty()) {
            siblings = List.of(product);
        }

        // Compare in-stock retailers only — OOS offers are omitted entirely
        List<Product> inStockSiblings = siblings.stream().filter(Product::isInStock).toList();
        List<Product> offerProducts = PriceSanity.withoutImplausibleLows(
                ProductMatching.dedupeByProvider(inStockSiblings).stream()
                        .sorted(Comparator.comparing(Product::getCurrentPrice))
                        .toList());
        Product imageSource = pickDisplayProduct(
                offerProducts.isEmpty() ? List.of(product) : offerProducts,
                product);
        List<ProductOfferDto> offers = offerProducts.stream()
                .map(p -> new ProductOfferDto(
                        p.getId(),
                        p.getProvider().getName(),
                        p.getProvider().getSlug(),
                        p.getCurrentPrice(),
                        p.getCurrency(),
                        p.isInStock(),
                        p.getProductUrl(),
                        p.getImageUrl()))
                .toList();

        return ProductDetailDto.from(product, history, offers, imageSource.getImageUrl());
    }

    public CatalogStatsDto catalogStats() {
        ProductRepository.CatalogStatsRow row = productRepository.catalogStats();
        return new CatalogStatsDto(
                row.getProductCount(),
                row.getStoreCount(),
                row.getComparableCount(),
                row.getAvgSavings());
    }

    public List<ProductDetailDto> compare(List<Long> ids) {
        if (ids.size() < 2 || ids.size() > 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Krahaso 2 deri në 4 produkte");
        }
        return ids.stream().map(this::findById).toList();
    }
}
