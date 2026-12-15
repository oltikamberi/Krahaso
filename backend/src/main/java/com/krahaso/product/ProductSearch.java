package com.krahaso.product;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Turns a shopper's words into terms that can match store titles.
 * Kosovo shoppers mix Albanian, Serbian loanwords and English spelled the way
 * it sounds ("ajfon", "vesh masin", "slusalke", "shtepiz"), and stores write
 * "Tavolinë", "Gen 3" or "8/256GB". Every term carries the store spellings it
 * stands for and, when it names a whole product type, that category.
 */
final class ProductSearch {

    private static final Set<String> STOPWORDS = Set.of(
            "per", "te", "tek", "dhe", "me", "ne", "nje", "edhe", "ose", "apo",
            "nga", "prej", "qe", "i", "e", "a", "of", "for", "the", "and", "or",
            "ka", "keni", "kam", "dua", "du", "lire", "lir", "mire", "mir", "ma",
            "cmim", "cmimi", "cmimet", "qmim", "qmimi", "sa", "kushton", "shitje",
            "blej", "bli", "ku", "cili", "cila", "new", "ri", "re", "za", "na", "u", "o"
    );

    /** Multi-word spoken forms that collapse into one term before splitting. */
    private static final Map<Pattern, String> PHRASES = phrases();

    /** Spoken word -> concept id. */
    private static final Map<String, String> ALIASES = new HashMap<>();

    /** Concept id -> store spellings, folded, space separated words. */
    private static final Map<String, List<String>> SPELLINGS = new HashMap<>();

    /** Concept id -> category slugs where every product counts as a weak match. */
    private static final Map<String, List<String>> CATEGORIES = new HashMap<>();

    /** Titles with these words are add-ons, shown after the real product. */
    private static final Set<String> ACCESSORY_WORDS = Set.of(
            "mbrojtese", "mbulese", "kellef", "kellefi", "kapak", "case", "cover", "futrolle",
            "xham", "glass", "kabllo", "kabell", "cable", "karikues", "charger", "adapter",
            "adaptor", "mbajtese", "mbajtes", "holder", "stand", "bateri", "battery",
            "powerbank", "cante", "bag", "shpinore", "docking", "dock", "aksesor", "aksesore",
            "accessory", "accessories", "mbushes", "filter", "filtra", "qese", "pjese",
            "rezerve", "kompatibil", "compatible", "remote", "telekomande", "lente",
            "zevendesues", "zevendesuese", "replacement", "jastek", "jasteke", "lecke",
            "brushe", "brush", "thase", "mop", "pad"
    );

    /**
     * A title that opens with one of these is a peripheral or a game. When the
     * shopper names a device line ("thinkpad", "ajfon", "ps5") it ranks after the device.
     */
    private static final Set<String> ADDON_OPENERS = Set.of(
            "tastiere", "tastier", "tastatur", "maus", "mouse", "mousepad", "webcam", "webkamera",
            "kamere", "cante", "karikues", "kellef", "mbrojtese", "xham", "mbajtese", "loje",
            "loja", "videoloje", "game", "kontroller", "set", "kabllo", "adapter", "stacion",
            "timon", "timoni", "pedale", "kokpit", "mbulese", "unaze",
            "brushe", "brush", "thase", "lecke", "aksesore", "filter"
    );

    /** Concepts that name a device rather than a peripheral. */
    private static final Set<String> DEVICE_CONCEPTS = Set.of(
            "phone", "iphone", "laptop", "macbook", "tablet", "playstation", "console", "gamingpc", "pc"
    );

    /** Device lines a shopper may type without saying "laptop" or "telefon". */
    private static final Set<String> DEVICE_LINES = Set.of(
            "thinkpad", "ideapad", "thinkbook", "vivobook", "zenbook", "probook", "elitebook",
            "latitude", "inspiron", "vostro", "pavilion", "victus", "omen", "legion", "loq",
            "zbook", "expertbook", "nitro", "aspire", "predator", "galaxy", "pixel", "redmi",
            "xbox", "switch", "surface", "yoga"
    );

    /** Desk and office phones show after smartphones unless asked for. */
    private static final Set<String> NICHE_WORDS = Set.of(
            "ip", "dect", "voip", "sip", "interfon", "fiks", "fiksi", "pa tel", "stacion", "baze"
    );

    /**
     * Stick / upright vacuums that stores sometimes mislabel as "robotike".
     * When the shopper asked for a robot vacuum these rank after the real ones.
     */
    private static final Set<String> STICK_VACUUM_WORDS = Set.of(
            "stick", "cordless", "unlimited", "vertikale", "vertikal", "handstick",
            "bbs711", "bbs", "bbh3", "bcs", "xc3031", "xc3133", "xc7057", "xc8057"
    );

    /**
     * Albanian endings shoppers add that stores drop: robotike→robot, fshesen→fshese.
     * Longest first so "ike" wins over "ik".
     */
    private static final List<String> WORD_ENDINGS = List.of(
            "ike", "ika", "eve", "ave", "esh", "en", "et", "at", "ja", "in", "it", "ik", "es", "ve"
    );

    private static final Pattern LETTERS_THEN_DIGITS = Pattern.compile("([a-z]+)(\\d+)");
    private static final Pattern DIGITS_THEN_LETTERS = Pattern.compile("(\\d+)([a-z]+)");

    static {
        concept("phone", List.of("telefon", "smartphone", "iphone", "redmi", "pixel"),
                List.of("telefona"),
                "telefon", "telefona", "telefoni", "telefonin", "telefonat", "telefonë", "telfon",
                "celular", "celulari", "celulare", "cel", "celi", "mobil", "mobile", "mobili",
                "smartphone", "smartfon", "smartfoni", "fon", "telefone", "phone", "mobitel");
        concept("iphone", List.of("iphone"), List.of(),
                "iphone", "iphona", "iphoni", "ajfon", "ajfoni", "ajfona", "ajfonin", "aifon",
                "ifon", "iphon", "ajphone", "aiphone");
        concept("samsung", List.of("samsung"), List.of(),
                "samsung", "samsungu", "samsunga", "samsungin", "sammsung", "samsug", "samung",
                "semsung", "samsun");
        concept("xiaomi", List.of("xiaomi", "redmi", "poco"), List.of(),
                "xiaomi", "xiomi", "shaomi", "shiaomi", "ksiaomi", "xaomi", "xiaomia");
        concept("laptop", List.of("laptop", "notebook", "macbook", "thinkpad", "ideapad", "vivobook",
                        "zenbook", "probook", "elitebook", "latitude", "inspiron", "vostro", "pavilion",
                        "victus", "omen", "legion", "loq", "rog", "tuf", "nitro", "aspire",
                        "predator", "zbook", "expertbook", "galaxy book"),
                List.of("laptope"),
                "laptop", "laptopa", "laptopi", "laptope", "laptopat", "laptopin", "laptopet",
                "llaptop", "llaptopi", "leptop", "leptopi", "laptp", "lapop", "notebook", "notebuk",
                "kompjuter portativ", "kompjuter portabel");
        concept("macbook", List.of("macbook"), List.of(),
                "macbook", "makbuk", "mekbuk", "macbok", "makbook", "macbuk", "mekbook", "makbuku");
        concept("tv", List.of("televizor", "tv", "oled", "qled", "qned", "smart tv"),
                List.of("televizore"),
                "tv", "tivi", "teve", "televizor", "televizori", "televizore", "televizoret",
                "televizion", "televizioni", "televizon", "televizijon", "televizija", "tvja", "tvs");
        concept("fridge", List.of("frigorifer", "friz", "ngrires", "frigo", "fridge"), List.of(),
                "frigorifer", "frigoriferi", "frigorifere", "frizh", "frizhi", "frizhider", "frizider",
                "frizhideri", "friz", "frigo", "fridge", "ngrires", "ngrirese", "frigorifier");
        concept("washer", List.of("rrobalarese", "lavatrice", "larese rrobash", "makine larese rroba",
                        "lavatriqe"), List.of(),
                "lavatriqe", "lavatrice", "lavatriqja", "veshmasin", "veshmasina", "veshmashin",
                "veshmashina", "rrobalarese", "rrobalares", "makine rrobash", "larese rrobash");
        concept("dishwasher", List.of("enelarese", "ene larese", "larese enesh", "pjatalarese"), List.of(),
                "enelarese", "enelares", "sudomasin", "sudomasina", "sudomashin", "sudomashina",
                "pjatalarese", "larese enesh", "makine enesh");
        concept("dryer", List.of("rrobatharese", "tharese rrobash"), List.of(),
                "rrobatharese", "susilica", "susilic", "sushilica", "tharese rrobash");
        concept("robotvacuum", List.of("fshese robot", "robot vacuum", "robotike", "roborock"),
                List.of(),
                "fshese robot", "fshese robotike", "fshes robot", "fshes robotike",
                "fshise robot", "fshise robotike", "fshesa robot", "fshesa robotike",
                "thithese robot", "thithese robotike", "robot vacuum", "robotike", "robotik",
                "roborock", "fsheserobot", "robotvacuum", "usisivac robot");
        concept("vacuum", List.of("fshese", "thithese", "vacuum"), List.of(),
                "fshese", "fshesa", "fshes", "fshesen", "fshise", "fshisa", "usisivac", "usisivaq",
                "usisavac", "usisvac", "usisivaci", "thithese", "vacuum", "aspirapolvere");
        concept("hood", List.of("aspirator"), List.of(),
                "aspirator", "aspiratori", "napa", "nape");
        concept("stove", List.of("shporet", "furre", "sobe gatimi", "pllake gatimi", "pllake induksioni"),
                List.of(),
                "shporet", "sporet", "shporeti", "sporeti", "shpore", "furre", "furra", "furri",
                "rerna", "rerne", "sobe gatimi");
        concept("microwave", List.of("mikrovale", "microwave"), List.of(),
                "mikrovale", "mikrovala", "mikrovalet", "mikrotalas", "mikrotalasna", "microwave");
        concept("airfryer", List.of("airfryer", "air fryer", "friteze", "fritoze"), List.of(),
                "airfryer", "ajrfrajer", "erfrajer", "frajer", "fritez", "friteze", "fritoze",
                "fritezi", "frityer", "fryer");
        concept("boiler", List.of("bojler", "boiler", "ngrohes uji"), List.of(),
                "bojler", "bojleri", "boiler", "ngrohes uji");
        concept("ac", List.of("kondicioner", "klima", "inverter"), List.of(),
                "klima", "klime", "klimen", "kondicioner", "kondicioneri", "kondicionere");
        concept("coffee", List.of("kafe", "espresso", "kafeje"), List.of(),
                "kafe", "kafeje", "espresso", "aparat kafe", "kafemakine", "dzezva");
        concept("iron", List.of("hekur", "iron"), List.of(),
                "hekur", "hekuri", "pegla", "peglla", "pegl", "hekur rrobash");
        concept("hairdryer", List.of("tharese flokesh", "fen per floke", "hair dryer"), List.of(),
                "fen", "fena", "feni", "tharese flokesh", "fen floke", "fen flokesh");
        concept("headphones", List.of("kufje", "headset", "earbuds", "airpods", "headphones", "buds"),
                List.of(),
                "kufje", "kufjet", "kufjen", "kufja", "slusalke", "slusalice", "slushalke",
                "slushalica", "headphones", "headphone", "headset", "earbuds", "earphones");
        concept("oneblade", List.of("oneblade", "one blade"), List.of(),
                "oneblade", "one blade", "onblade", "wanblade", "uanblade");
        concept("oneplus", List.of("oneplus", "one plus"), List.of(),
                "oneplus", "one plus", "wanplus", "uanplus");
        concept("airpods", List.of("airpods"), List.of(),
                "airpods", "ajrpods", "ajrpodsa", "erpods", "erpodsa", "airpod", "ajrpodse");
        concept("mouse", List.of("maus", "mouse", "mi kompjuteri", "mi gaming", "mi wireless"), List.of(),
                "maus", "mausi", "mausin", "miu", "mouse", "mis");
        concept("keyboard", List.of("tastiere", "keyboard"), List.of(),
                "tastier", "tastiere", "tastiera", "tastieren", "tastatura", "tastatur", "keyboard");
        concept("chair", List.of("karrige", "chair", "kolltuk"), List.of(),
                "karrige", "karrigia", "karrigen", "karrig", "stolica", "stolic", "chair", "kolltuk");
        concept("desk", List.of("tavoline", "tryeze", "desk"), List.of(),
                "tavoline", "tavolina", "tavolin", "tavolinen", "tryeze", "tryezen", "desk", "sto", "stol");
        concept("monitor", List.of("monitor"), List.of(),
                "monitor", "monitori", "monitore", "monitorin", "ekran", "ekrani");
        concept("playstation", List.of("playstation", "ps5", "ps 5", "ps4", "ps 4"), List.of(),
                "playstation", "plejstejshen", "plejstejshn", "plejstejshon", "plejstation", "plejka",
                "plejki", "plejke", "pleji", "plej", "pleistation", "play station");
        concept("game", List.of("videoloje", "loje", "loja", "game"), List.of(),
                "loje", "loja", "lojen", "lojera", "lojra", "lojrat", "videoloje", "videoloja", "game",
                "games", "igrica", "igrice", "igra");
        concept("console", List.of("konzole", "console", "konsole", "playstation", "xbox", "nintendo switch"),
                List.of(),
                "konzol", "konzola", "konzole", "konsol", "konsola", "konsole", "console", "konzolen");
        concept("controller", List.of("kontroller", "gamepad", "joystick", "kontrollues", "kontrollor",
                        "dualsense", "controller"), List.of(),
                "kontroller", "kontrolleri", "kontroler", "kontrolleret", "xhojstik", "dzojstik",
                "dzhojstik", "xhojstiku", "joystik", "joystick", "gamepad", "dzojstiku", "controller",
                "dualsense", "dzojstici");
        concept("gamingpc", List.of("pc gaming", "gaming pc"), List.of(),
                "shtepiz", "shtepiza", "shtepize", "shtepizen", "shtepizi", "shtepiak", "shtepiake",
                "shtepizat", "kompjuter gaming", "pc gaming", "gaming pc", "kompjuter per gaming");
        concept("pc", List.of("pc", "desktop", "kompjuter"), List.of(),
                "pc", "kompjuter", "kompjuteri", "kompjutera", "kompjuterin", "desktop", "kompjutor");
        concept("tablet", List.of("tablet", "ipad", "galaxy tab", "tab "), List.of(),
                "tablet", "tableti", "tableta", "tabletin", "ipad", "ajpad", "ipadi", "ajpadi");
        concept("watch", List.of("smartwatch", "smart watch", "watch", "ore", "ora inteligjente", "band"),
                List.of(),
                "smartwatch", "smart watch", "sat", "saat", "ore", "ora", "orë", "ora smart", "ore smart",
                "watch");
        concept("speaker", List.of("altoparlant", "speaker", "bokse", "soundbar", "zvucnik"), List.of(),
                "zvucnik", "zvucniku", "zvucnici", "bokse", "boks", "boksa", "altoparlant", "altoparlante",
                "speaker", "zvucnikt", "soundbar");
        concept("printer", List.of("printer", "printues", "shtypes"), List.of(),
                "printer", "printeri", "printues", "shtypes", "shtypese");
        concept("camera", List.of("kamere", "camera", "webcam", "webkamera"), List.of(),
                "kamere", "kamera", "kameren", "camera", "webcam", "webkamera");
        concept("charger", List.of("karikues", "charger", "mbushes"), List.of(),
                "karikues", "karikuesi", "punjac", "punjaq", "charger", "mbushes", "adapter");
        concept("case", List.of("mbrojtese", "kellef", "case", "cover", "mbulese", "futrolle"), List.of(),
                "mbrojtese", "kellef", "kellefi", "maske", "maska", "futrolle", "case", "cover", "mbulese");
    }

    private ProductSearch() {
    }

    /**
     * One query word: the store spellings that satisfy it and the categories
     * that weakly do. {@code device} marks words like "iphone" or "s25" whose
     * "për ..." titles are add-ons.
     */
    record Term(String word, List<String> spellings, List<String> categories, boolean concept,
                boolean device) {
    }

    record Parsed(List<Term> terms, String phrase, boolean wantsAccessory, boolean wantsNiche,
                  boolean wantsDevice) {
        boolean isEmpty() {
            return terms.isEmpty();
        }
    }

    static String normalize(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }
        String lower = text.toLowerCase(Locale.ROOT);
        StringBuilder folded = new StringBuilder(lower.length());
        for (int i = 0; i < lower.length(); i++) {
            folded.append(fold(lower.charAt(i)));
        }
        return folded.toString().replaceAll("[^a-z0-9]+", " ").trim();
    }

    static List<String> tokens(String query) {
        return parse(query).terms().stream().map(Term::word).toList();
    }

    static Parsed parse(String query) {
        String normalized = normalize(query);
        for (Map.Entry<Pattern, String> phrase : PHRASES.entrySet()) {
            normalized = phrase.getKey().matcher(normalized).replaceAll(phrase.getValue());
        }
        normalized = normalized.trim().replaceAll("\\s+", " ");

        Map<String, Term> terms = new LinkedHashMap<>();
        boolean wantsAccessory = false;
        boolean wantsNiche = false;
        boolean wantsDevice = false;
        for (String piece : normalized.split(" ")) {
            if (piece.isEmpty() || STOPWORDS.contains(piece)) {
                continue;
            }
            if (ACCESSORY_WORDS.contains(piece)) {
                wantsAccessory = true;
            }
            if (NICHE_WORDS.contains(piece)) {
                wantsNiche = true;
            }
            if (DEVICE_LINES.contains(piece)) {
                wantsDevice = true;
            }
            String concept = ALIASES.get(piece);
            if (concept != null) {
                if ("case".equals(concept) || "charger".equals(concept)) {
                    wantsAccessory = true;
                }
                if (DEVICE_CONCEPTS.contains(concept)) {
                    wantsDevice = true;
                }
                terms.putIfAbsent("concept:" + concept, new Term(piece, SPELLINGS.get(concept),
                        CATEGORIES.getOrDefault(concept, List.of()), true, DEVICE_CONCEPTS.contains(concept)));
            } else if (piece.length() >= 2 || Character.isDigit(piece.charAt(0))) {
                terms.putIfAbsent(piece, new Term(piece, List.of(piece), List.of(), false, isDeviceWord(piece)));
            }
            if (terms.size() == 8) {
                break;
            }
        }
        return new Parsed(new ArrayList<>(terms.values()), normalized, wantsAccessory, wantsNiche,
                wantsDevice);
    }

    /** Swaps a word stores never write for the closest title word, e.g. "lenvo" -> "lenovo". */
    static Parsed correct(Parsed parsed, Map<String, Integer> vocabulary) {
        if (vocabulary == null || vocabulary.isEmpty()) {
            return parsed;
        }
        List<Term> corrected = new ArrayList<>(parsed.terms().size());
        for (Term term : parsed.terms()) {
            if (term.concept() || term.word().length() < 4 || hasDigit(term.word())
                    || knownPrefix(term.word(), vocabulary)) {
                corrected.add(term);
                continue;
            }
            String best = closestWord(term.word(), vocabulary);
            corrected.add(best == null ? term
                    : new Term(best, List.of(best), List.of(), false, isDeviceWord(best)));
        }
        return new Parsed(corrected, parsed.phrase(), parsed.wantsAccessory(), parsed.wantsNiche(),
                parsed.wantsDevice());
    }

    /** LIKE patterns against " " + folded title + " ". */
    static List<String> patterns(Term term) {
        List<String> patterns = new ArrayList<>();
        for (String spelling : term.spellings()) {
            for (String variant : variants(spelling)) {
                patterns.add(likePattern(variant));
            }
        }
        if (!term.concept() && term.word().length() >= 6 && !hasDigit(term.word())) {
            patterns.add("%" + term.word().substring(0, term.word().length() - 1) + "%");
        }
        return patterns.stream().distinct().toList();
    }

    static List<String> patterns(String token) {
        return patterns(parse(token).terms().getFirst());
    }

    static int score(String name, String brand, List<String> tokens) {
        return score(name, brand, null, parse(String.join(" ", tokens)));
    }

    /**
     * Higher is closer. Zero means the title shares nothing with the query.
     * A title that says the word beats a product that only sits in the
     * matching category, every word matching beats some, and a case "për
     * iPhone" ranks after the iPhone itself.
     */
    static int score(String name, String brand, String categorySlug, Parsed parsed) {
        if (parsed.isEmpty()) {
            return 0;
        }
        String title = " " + normalize(name + " " + (brand == null ? "" : brand)) + " ";
        if (title.isBlank()) {
            return 0;
        }
        int score = 0;
        int matched = 0;
        boolean anyInTitle = false;
        for (Term term : parsed.terms()) {
            int points = termPoints(title, categorySlug, term);
            if (points > 0) {
                matched++;
                score += points;
                if (points >= 12) {
                    anyInTitle = true;
                }
            }
        }
        if (matched == 0) {
            return 0;
        }
        if (matched == parsed.terms().size()) {
            score += 40;
        }
        if (parsed.terms().size() > 1 && title.contains(" " + parsed.phrase() + " ")) {
            score += 20;
        }
        if (!parsed.wantsAccessory() && isAccessory(title, parsed)) {
            score -= 60;
        }
        if (!parsed.wantsNiche() && containsAny(title, NICHE_WORDS)) {
            score -= 15;
        }
        if (parsed.wantsDevice() && !parsed.wantsAccessory() && opensWithAddon(title, parsed)) {
            score -= 30;
        }
        if (wantsRobotVacuum(parsed) && containsAny(title, STICK_VACUUM_WORDS)) {
            // Stores sometimes put "robotike" on a stick vacuum; keep real robots first
            score -= 45;
        }
        if (!anyInTitle) {
            score -= 5;
        }
        return Math.max(score, 1);
    }

    private static boolean wantsRobotVacuum(Parsed parsed) {
        if (parsed.phrase().contains("fsheserobot") || parsed.phrase().contains("robotvacuum")) {
            return true;
        }
        for (Term term : parsed.terms()) {
            for (String spelling : term.spellings()) {
                if (spelling.contains("fshese robot") || spelling.equals("robotike")
                        || spelling.equals("roborock") || spelling.equals("robot vacuum")) {
                    return true;
                }
            }
        }
        return false;
    }

    private static int termPoints(String title, String categorySlug, Term term) {
        for (String spelling : term.spellings()) {
            for (String variant : variants(spelling)) {
                if (containsWord(title, variant)) {
                    return term.concept() && !spelling.equals(term.spellings().getFirst()) ? 13 : 15;
                }
            }
        }
        if (categorySlug != null && term.categories().contains(categorySlug)) {
            return 8;
        }
        if (!term.concept() && fuzzy(term.word(), title)) {
            return 7;
        }
        return 0;
    }

    /** "Kellëf për iPhone 17" or "Karikues Samsung" is an add-on, not the product. */
    private static boolean isAccessory(String title, Parsed parsed) {
        if (containsAny(title, ACCESSORY_WORDS)) {
            return true;
        }
        for (Term term : parsed.terms()) {
            if (!term.device()) {
                continue;
            }
            for (String spelling : term.spellings()) {
                if (Pattern.compile(" (?:per|for) (?:[a-z0-9]+ ){0,3}" + Pattern.quote(spelling))
                        .matcher(title).find()) {
                    return true;
                }
            }
        }
        return false;
    }

    private static boolean opensWithAddon(String title, Parsed parsed) {
        String trimmed = title.trim();
        int space = trimmed.indexOf(' ');
        String opener = space < 0 ? trimmed : trimmed.substring(0, space);
        if (!ADDON_OPENERS.contains(opener)) {
            return false;
        }
        for (Term term : parsed.terms()) {
            if (term.word().equals(opener) || term.spellings().contains(opener)) {
                return false;
            }
        }
        return true;
    }

    private static boolean isDeviceWord(String word) {
        return DEVICE_LINES.contains(word) || LETTERS_THEN_DIGITS.matcher(word).matches();
    }

    private static boolean containsAny(String title, Set<String> words) {
        for (String word : words) {
            if (title.contains(" " + word + " ")) {
                return true;
            }
        }
        return false;
    }

    /**
     * Words match on their start, so "tavolin" finds "tavoline" and "256" finds
     * "256gb", but "17" does not find "170" and "tv" does not find "tvshow".
     */
    private static boolean containsWord(String title, String spelling) {
        if (Character.isDigit(spelling.charAt(0))) {
            return Pattern.compile("(?<![0-9])" + Pattern.quote(spelling) + "(?![0-9])")
                    .matcher(title).find();
        }
        if (hasDigit(spelling) || spelling.length() <= 3) {
            return Pattern.compile(" " + Pattern.quote(spelling) + "(?![0-9])[a-z]{0,3} ")
                    .matcher(title).find();
        }
        return title.contains(" " + spelling);
    }

    /**
     * "gen3" → "gen 3", "256gb" → "256 gb", and Albanian endings shoppers type
     * that stores drop: "robotike" → "robot", "fshesen" → "fshes".
     */
    private static List<String> variants(String spelling) {
        List<String> variants = new ArrayList<>(4);
        variants.add(spelling);
        Matcher letters = LETTERS_THEN_DIGITS.matcher(spelling);
        if (letters.matches()) {
            variants.add(letters.group(1) + " " + letters.group(2));
        }
        Matcher digits = DIGITS_THEN_LETTERS.matcher(spelling);
        if (digits.matches()) {
            variants.add(digits.group(1) + " " + digits.group(2));
        }
        if (!hasDigit(spelling) && !spelling.contains(" ")) {
            for (String ending : WORD_ENDINGS) {
                if (spelling.length() - ending.length() >= 4 && spelling.endsWith(ending)) {
                    String stem = spelling.substring(0, spelling.length() - ending.length());
                    if (!variants.contains(stem)) {
                        variants.add(stem);
                    }
                    break;
                }
            }
        }
        return variants;
    }

    private static String likePattern(String variant) {
        String safe = variant.replace("%", "").replace("_", "");
        return Character.isDigit(safe.charAt(0)) ? "%" + safe + "%" : "% " + safe + "%";
    }

    private static boolean fuzzy(String token, String title) {
        if (token.length() < 5 || hasDigit(token)) {
            return false;
        }
        int limit = token.length() >= 8 ? 2 : 1;
        for (String word : title.trim().split(" ")) {
            if (Math.abs(word.length() - token.length()) > limit) {
                continue;
            }
            if (distance(token, word) <= limit) {
                return true;
            }
        }
        return false;
    }

    private static boolean knownPrefix(String word, Map<String, Integer> vocabulary) {
        if (vocabulary.containsKey(word)) {
            return true;
        }
        for (String known : vocabulary.keySet()) {
            if (known.startsWith(word)) {
                return true;
            }
        }
        return false;
    }

    private static String closestWord(String word, Map<String, Integer> vocabulary) {
        int limit = word.length() >= 8 ? 2 : 1;
        String best = null;
        int bestDistance = Integer.MAX_VALUE;
        int bestCount = -1;
        for (Map.Entry<String, Integer> entry : vocabulary.entrySet()) {
            String known = entry.getKey();
            if (Math.abs(known.length() - word.length()) > limit) {
                continue;
            }
            int d = distance(word, known);
            if (d > limit) {
                continue;
            }
            if (d < bestDistance || (d == bestDistance && entry.getValue() > bestCount)) {
                best = known;
                bestDistance = d;
                bestCount = entry.getValue();
            }
        }
        return best;
    }

    private static boolean hasDigit(String text) {
        for (int i = 0; i < text.length(); i++) {
            if (Character.isDigit(text.charAt(i))) {
                return true;
            }
        }
        return false;
    }

    private static int distance(String left, String right) {
        int[] prev = new int[right.length() + 1];
        int[] curr = new int[right.length() + 1];
        for (int j = 0; j <= right.length(); j++) {
            prev[j] = j;
        }
        for (int i = 1; i <= left.length(); i++) {
            curr[0] = i;
            for (int j = 1; j <= right.length(); j++) {
                int cost = left.charAt(i - 1) == right.charAt(j - 1) ? 0 : 1;
                curr[j] = Math.min(Math.min(curr[j - 1] + 1, prev[j] + 1), prev[j - 1] + cost);
            }
            int[] swap = prev;
            prev = curr;
            curr = swap;
        }
        return prev[right.length()];
    }

    private static void concept(String id, List<String> spellings, List<String> categories,
                                String... aliases) {
        SPELLINGS.put(id, spellings.stream().map(ProductSearch::normalize).toList());
        CATEGORIES.put(id, categories);
        for (String alias : aliases) {
            String key = normalize(alias);
            if (key.contains(" ")) {
                PHRASES.put(Pattern.compile("\\b" + Pattern.quote(key) + "\\b"), key.replace(" ", ""));
                ALIASES.putIfAbsent(key.replace(" ", ""), id);
            } else {
                ALIASES.putIfAbsent(key, id);
            }
        }
    }

    private static Map<Pattern, String> phrases() {
        Map<Pattern, String> phrases = new LinkedHashMap<>();
        phrases.put(Pattern.compile("\\bvesh ?ma[sz]h?in\\w*"), "lavatriqe");
        phrases.put(Pattern.compile("\\bsudo ?ma[sz]h?in\\w*"), "enelarese");
        phrases.put(Pattern.compile("\\bmakin\\w* (per )?(larese )?(rroba|rrobash|tesha)\\b"), "lavatriqe");
        phrases.put(Pattern.compile("\\bmakin\\w* (per )?(larese )?(ene|enesh|pjata)\\b"), "enelarese");
        phrases.put(Pattern.compile("\\bsmart ?tv\\b"), "tv");
        phrases.put(Pattern.compile("\\b(smart ?ore|ore smart|smart ?watch|ora smart|smart ?ora)\\b"), "smartwatch");
        phrases.put(Pattern.compile("\\bair ?fr[ya]+er\\b"), "airfryer");
        phrases.put(Pattern.compile("\\bpower ?bank\\b"), "powerbank");
        phrases.put(Pattern.compile("\\bplay ?station\\b"), "playstation");
        phrases.put(Pattern.compile("\\bps ?([345])( pro| slim)?\\b"), "playstation $1$2");
        phrases.put(Pattern.compile("\\b(pc|kompjuter\\w*) (per )?gaming\\b"), "shtepiz");
        phrases.put(Pattern.compile("\\bgaming (pc|kompjuter\\w*)\\b"), "shtepiz");
        phrases.put(Pattern.compile("\\bi ?phone\\b"), "iphone");
        phrases.put(Pattern.compile("\\bmac ?book\\b"), "macbook");
        phrases.put(Pattern.compile("\\bair ?pods\\b"), "airpods");
        // "fshese robotike" / "fshise robot" → one term; titles usually say "FSHESE ROBOT"
        phrases.put(Pattern.compile(
                "\\bfsh[ei]s\\w* roboti?k?\\w*\\b"), "fsheserobot");
        phrases.put(Pattern.compile(
                "\\b(thithe|usisivac|usisivaq|usisavac)\\w* roboti?k?\\w*\\b"), "fsheserobot");
        phrases.put(Pattern.compile("\\brobot ?vacuum\\b"), "fsheserobot");
        phrases.put(Pattern.compile("\\brobotik[ae]?\\b"), "fsheserobot");
        return phrases;
    }

    private static char fold(char c) {
        return switch (c) {
            case 'ë', 'é', 'è', 'ê' -> 'e';
            case 'ç', 'ć', 'č' -> 'c';
            case 'á', 'à', 'ä', 'â' -> 'a';
            case 'í', 'ì', 'ï', 'î' -> 'i';
            case 'ó', 'ò', 'ö', 'ô' -> 'o';
            case 'ú', 'ù', 'ü', 'û' -> 'u';
            case 'ý', 'ÿ' -> 'y';
            case 'ñ' -> 'n';
            case 'š' -> 's';
            case 'ž' -> 'z';
            case 'đ' -> 'd';
            default -> c;
        };
    }
}
