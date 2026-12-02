package com.krahaso.product;

import com.krahaso.product.dto.GroupedProductDto;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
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

    /** Two rows. A gaming category page keeps a chair, a table and accessories in each block. */
    private static final int GAMING_WINDOW = COLUMNS * 2;

    /** One home page. */
    private static final int HOME_WINDOW = COLUMNS * 6;

    private static final Pattern CHAIR = Pattern.compile("\\b(?:karrige\\w*|chair\\w*)\\b");
    private static final Pattern TABLE = Pattern.compile("\\b(?:tavolin\\w*|desks?|gaming\\s+table)\\b");
    private static final Pattern ACCESSORY = Pattern.compile(
            "\\b(?:kufje\\w*|headset\\w*|headphone\\w*|tastier\\w*|keyboard\\w*|maus\\w*|mouse\\w*"
                    + "|mikrofon\\w*|microphone\\w*|webcam\\w*|kontroller\\w*"
                    + "|controller\\w*|gamepad\\w*|volan\\w*|pedal\\w*|mousepad\\w*|keypad\\w*)\\b");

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
        return withHomeGamingGear(placed.stream().map(Card::product).toList());
    }

    /**
     * A gaming category ordered by savings is mostly monitors. Each two rows
     * keep a chair, a gaming table and two accessories when the catalog has
     * them, by swapping those in for later monitors. The first product in the
     * block stays put unless it is the only monitor left to swap.
     */
    public static List<GroupedProductDto> withGamingGear(List<GroupedProductDto> ordered) {
        return weave(ordered, GAMING_WINDOW, 1, 2, 1, false);
    }

    /**
     * Home pages already mix categories. Each page still keeps one gaming chair,
     * one gaming table and one accessory in a gaming slot, instead of filling
     * every gaming slot with another monitor.
     */
    static List<GroupedProductDto> withHomeGamingGear(List<GroupedProductDto> ordered) {
        return weave(ordered, HOME_WINDOW, 1, 1, 1, true);
    }

    private static List<GroupedProductDto> weave(List<GroupedProductDto> items,
                                                 int window,
                                                 int chairQuota,
                                                 int accessoryQuota,
                                                 int tableQuota,
                                                 boolean gamingSlotsOnly) {
        List<GroupedProductDto> result = new ArrayList<>(items);
        for (int start = 0; start < result.size(); start += window) {
            int end = Math.min(start + window, result.size());
            pull(result, start, end, Gear.CHAIR, chairQuota, gamingSlotsOnly);
            pull(result, start, end, Gear.ACCESSORY, accessoryQuota, gamingSlotsOnly);
            pull(result, start, end, Gear.TABLE, tableQuota, gamingSlotsOnly);
        }
        return result;
    }

    private static void pull(List<GroupedProductDto> items,
                             int start,
                             int end,
                             Gear wanted,
                             int quota,
                             boolean gamingSlotsOnly) {
        int available = 0;
        for (int i = start; i < items.size(); i++) {
            if (gear(items.get(i)) == wanted) {
                available++;
            }
        }
        int target = Math.min(quota, available);
        int have = 0;
        for (int i = start; i < end; i++) {
            if (gear(items.get(i)) == wanted) {
                have++;
            }
        }
        while (have < target) {
            int donor = -1;
            for (int i = end; i < items.size(); i++) {
                if (gear(items.get(i)) == wanted) {
                    donor = i;
                    break;
                }
            }
            if (donor < 0) {
                return;
            }
            int slot = -1;
            for (int i = end - 1; i >= start; i--) {
                if (swappable(items.get(i), gamingSlotsOnly)) {
                    slot = i;
                    break;
                }
            }
            if (slot < 0) {
                return;
            }
            Collections.swap(items, slot, donor);
            have++;
        }
    }

    private static boolean swappable(GroupedProductDto item, boolean gamingSlotsOnly) {
        if (gear(item) != Gear.OTHER) {
            return false;
        }
        if (!gamingSlotsOnly) {
            return true;
        }
        return "gaming".equals(item.categorySlug());
    }

    enum Gear {
        CHAIR, TABLE, ACCESSORY, OTHER
    }

    static Gear gear(GroupedProductDto product) {
        String name = fold(product.name());
        if (CHAIR.matcher(name).find()) {
            return Gear.CHAIR;
        }
        if (TABLE.matcher(name).find()) {
            return Gear.TABLE;
        }
        if (ACCESSORY.matcher(name).find()) {
            return Gear.ACCESSORY;
        }
        return Gear.OTHER;
    }

    private static String fold(String name) {
        if (name == null || name.isBlank()) {
            return "";
        }
        String lower = name.toLowerCase(Locale.ROOT);
        return Normalizer.normalize(lower, Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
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
