package com.krahaso.product;

import com.krahaso.product.dto.GroupedProductDto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Homepage order for a price-comparison grid.
 * Higher means a more useful comparison (more stores), with a small boost for
 * products added in the last two weeks. The current iPhone generation ranks
 * above other phones that the same number of stores sell. A row then takes the
 * next strong product from another category, so one model cannot fill the row.
 * Price sorts stay strict and never come through here.
 */
public final class CatalogMerchandising {

    /** Matches the home and category grids. */
    static final int COLUMNS = 4;

    /** A just-added product can rise by about one store, not past a much better comparison. */
    static final int NEW_BOOST = 1;

    static final int NEW_DAYS = 14;

    /** How far down the store count a row may reach to avoid a run of lookalikes. */
    static final int STORE_GAP = 2;

    private static final Pattern MODEL_CODE = Pattern.compile("\\b[a-z]{2,8}\\d{2,}[a-z0-9]*\\b");
    private static final Pattern IPHONE_GENERATION = Pattern.compile("\\biphone\\s*(1\\d)\\b");
    private static final Pattern NOT_A_HANDSET = Pattern.compile(
            "\\b(?:cover|case|magsafe|karikim|charger|wireless|kontroll\\w*|kontroller|stacion)\\b");

    private static final Set<String> DROP = Set.of(
            "laptop", "monitor", "gaming", "televizor", "tv", "led", "qled", "oled", "qned",
            "telefon", "smartphone", "phone", "gsm", "smart",
            "black", "white", "silver", "blue", "gold", "pink", "gray", "grey", "green", "red",
            "sky", "zi", "zeze", "bardhe", "bardhë", "kuq", "kaltër", "kalter", "argjend", "hiri",
            "inch", "fhd", "uhd", "qhd", "hd", "ips", "hdr", "hdr10",
            "ram", "ssd", "hdd", "wifi", "5g", "4g", "lte", "gb", "tb",
            "intel", "amd", "nvidia", "geforce", "graphics", "core", "essential", "series",
            "full", "digital", "dixhitale", "per", "për", "dhe", "and"
    );

    private CatalogMerchandising() {
    }

    public record Card(GroupedProductDto product, Instant addedAt) {
    }

    public static List<GroupedProductDto> arrange(List<Card> cards) {
        Instant newest = cards.stream()
                .map(CatalogMerchandising::addedAt)
                .max(Comparator.naturalOrder())
                .orElse(Instant.EPOCH);
        int newestIphone = cards.stream()
                .mapToInt(card -> iphoneGeneration(card.product().name()))
                .max()
                .orElse(0);
        List<Card> pool = new ArrayList<>(cards);
        pool.sort(relevanceOrder(newest, newestIphone));

        List<Card> placed = new ArrayList<>();
        while (!pool.isEmpty()) {
            placed.add(pool.remove(select(pool, placed)));
        }
        return placed.stream().map(Card::product).toList();
    }

    private static Comparator<Card> relevanceOrder(Instant newest, int newestIphone) {
        return Comparator
                .comparingInt((Card card) -> relevance(card, newest)).reversed()
                .thenComparing(Comparator.comparingInt((Card card) -> currentIphone(card, newestIphone)).reversed())
                .thenComparing(CatalogMerchandising::addedAt, Comparator.reverseOrder())
                .thenComparing(
                        (Card card) -> card.product().lowestPrice(),
                        Comparator.nullsLast(BigDecimal::compareTo))
                .thenComparing(
                        (Card card) -> card.product().name(),
                        Comparator.nullsLast(String.CASE_INSENSITIVE_ORDER));
    }

    private static int relevance(Card card, Instant newest) {
        int stores = card.product().offerCount();
        long days = ChronoUnit.DAYS.between(addedAt(card), newest);
        if (days <= NEW_DAYS) {
            return stores + NEW_BOOST;
        }
        return stores;
    }

    /** 1 when this card is a handset from the newest iPhone generation in the list. */
    private static int currentIphone(Card card, int newestIphone) {
        if (newestIphone <= 0) {
            return 0;
        }
        return iphoneGeneration(card.product().name()) == newestIphone ? 1 : 0;
    }

    static int iphoneGeneration(String name) {
        if (name == null || name.isBlank()) {
            return 0;
        }
        String normalized = name.toLowerCase(Locale.ROOT);
        if (NOT_A_HANDSET.matcher(normalized).find()) {
            return 0;
        }
        Matcher matcher = IPHONE_GENERATION.matcher(normalized);
        int generation = 0;
        while (matcher.find()) {
            generation = Math.max(generation, Integer.parseInt(matcher.group(1)));
        }
        return generation;
    }

    private static int select(List<Card> pool, List<Card> placed) {
        int rowStart = placed.size() - (placed.size() % COLUMNS);
        Set<String> categories = new HashSet<>();
        Set<String> families = new HashSet<>();
        for (int i = rowStart; i < placed.size(); i++) {
            categories.add(categoryOf(placed.get(i)));
            families.add(familyKey(placed.get(i).product()));
        }

        int bar = pool.getFirst().product().offerCount() - STORE_GAP;
        int differentFamily = -1;
        for (int i = 0; i < pool.size(); i++) {
            Card candidate = pool.get(i);
            if (candidate.product().offerCount() < bar) {
                break;
            }
            if (families.contains(familyKey(candidate.product()))) {
                continue;
            }
            if (differentFamily < 0) {
                differentFamily = i;
            }
            if (!categories.contains(categoryOf(candidate))) {
                return i;
            }
        }
        return differentFamily >= 0 ? differentFamily : 0;
    }

    private static Instant addedAt(Card card) {
        return card.addedAt() == null ? Instant.EPOCH : card.addedAt();
    }

    private static String categoryOf(Card card) {
        String slug = card.product().categorySlug();
        if (slug == null || slug.isBlank()) {
            return "_";
        }
        return slug;
    }

    static String familyKey(GroupedProductDto product) {
        String raw = product.name() == null ? "" : product.name().toLowerCase(Locale.ROOT);
        String collapsed = raw.replace('\u00a0', ' ').replaceAll("[^a-z0-9]+", " ").trim();

        Matcher matcher = MODEL_CODE.matcher(collapsed);
        String model = null;
        while (matcher.find()) {
            String token = matcher.group();
            if (token.matches("i[3579].*") || token.matches(".*(?:gb|tb|hz)$")) {
                continue;
            }
            if (model == null || token.length() > model.length()) {
                model = token;
            }
        }
        if (model != null) {
            return model;
        }

        StringBuilder signature = new StringBuilder();
        int kept = 0;
        for (String token : collapsed.split(" ")) {
            if (token.length() < 2 || DROP.contains(token) || spec(token)) {
                continue;
            }
            if (signature.length() > 0) {
                signature.append(' ');
            }
            signature.append(token);
            if (++kept == 5) {
                break;
            }
        }
        return signature.isEmpty() ? collapsed : signature.toString();
    }

    private static boolean spec(String token) {
        if (token.matches("\\d+(?:gb|tb|hz|ms|w)")) {
            return true;
        }
        if (!token.matches("\\d+(?:\\.\\d+)?")) {
            return false;
        }
        if (token.contains(".")) {
            return true;
        }
        try {
            return Integer.parseInt(token) >= 24;
        } catch (NumberFormatException ex) {
            return true;
        }
    }
}
