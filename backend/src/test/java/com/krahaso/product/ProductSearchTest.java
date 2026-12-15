package com.krahaso.product;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class ProductSearchTest {

    private static int score(String title, String category, String query) {
        return ProductSearch.score(title, null, category, ProductSearch.parse(query));
    }

    @Test
    @DisplayName("shopper words drop filler and keep the product words")
    void tokensIgnoreFillerWords() {
        assertThat(ProductSearch.tokens("tavoline per gaming"))
                .containsExactly("tavoline", "gaming");
        assertThat(ProductSearch.tokens("thinkpad e16 gen3"))
                .containsExactly("thinkpad", "e16", "gen3");
        assertThat(ProductSearch.tokens("sa kushton iphone 17 ma i lire"))
                .containsExactly("iphone", "17");
    }

    @Test
    @DisplayName("a gaming table matches tavoline per gaming ahead of a gaming chair")
    void ranksTheCloserTitleFirst() {
        int table = score("Tavolinë gaming Huzaro Hero 1.9, 120x60 cm, MDF, e bardhë", "gaming",
                "tavoline per gaming");
        int chair = score("Karrige Trust Gaming GXT708R, e zezë/ kuqe", "gaming", "tavoline per gaming");

        assertThat(table).isGreaterThan(chair);
        assertThat(chair).isGreaterThan(0);
    }

    @Test
    @DisplayName("gen3 matches a title that writes Gen 3")
    void splitsGluedSpecTokens() {
        assertThat(score("Lenovo ThinkPad E16 Gen 3, 16\", Intel Core i5", "laptope", "thinkpad e16 gen3"))
                .isGreaterThan(score("Lenovo ThinkPad E14 Gen 2", "laptope", "thinkpad e16 gen3"));
    }

    @Test
    @DisplayName("one blade finds the Philips OneBlade, not Xbox One games or a OneUp mop")
    void oneBladeIsOneProduct() {
        assertThat(score("Brisk Philips OneBlade Pro 360 QP6551/15", "pajisje-shtepiake", "one blade"))
                .isGreaterThan(0);
        assertThat(score("Philips One Blade QP2724/20", "pajisje-shtepiake", "one blade"))
                .isGreaterThan(0);
        assertThat(score("Lojë XBOX One Monster Hunter Stories, RPG aventurë", "gaming", "one blade")).isZero();
        assertThat(score("Fshesë elektrike Philips 5000 Series OneUp (XV5113/01) – blu",
                "pajisje-shtepiake", "one blade")).isZero();
    }

    @Test
    @DisplayName("shtepiz means a gaming desktop, not a home chair or a laptop")
    void shtepizMeansGamingDesktop() {
        assertThat(score("PC Gaming Asus ROG G700, Intel Core Ultra 7, RTX 5080", "gaming", "shtepiz"))
                .isGreaterThan(0);
        assertThat(score("Karrige për shtëpi gaming, e zezë", "gaming", "shtepiz")).isZero();
        assertThat(score("Laptop Gaming Lenovo LOQ 15", "laptope", "shtepiz")).isZero();
        assertThat(score("PC GAMING RYZEN 7 7800X3D RTX 5070", "gaming", "shtepiz gaming"))
                .isGreaterThan(score("Laptop Gaming Lenovo LOQ 15", "laptope", "shtepiz gaming"));
    }

    @Test
    @DisplayName("laptop finds laptops whose title never says laptop, and bags rank after them")
    void laptopUsesCategoryAndBrandLines() {
        int thinkpad = score("Lenovo ThinkPad E16 Gen 3 Intel Core Ultra 5", "laptope", "laptop");
        int plain = score("HP 250 G10 15.6\" i5 16GB 512GB", "laptope", "laptop");
        int bag = score("Çantë për laptop Targus 15.6\"", "laptope", "laptop");

        assertThat(thinkpad).isGreaterThan(plain);
        assertThat(plain).isGreaterThan(bag);
        assertThat(score("Fshesë elektrike Bosch", "pajisje-shtepiake", "laptop")).isZero();
    }

    @Test
    @DisplayName("iphone, ajfon and celular reach phones before cases and controllers")
    void phonesBeforeAccessories() {
        int phone = score("Apple iPhone 17 Pro Max 256GB Deep Blue", "telefona", "ajfon");
        int controller = score("Kontroller Backbone One PS Edition për iPhone", "gaming", "iphone");

        assertThat(phone).isGreaterThan(controller);
        assertThat(score("SAMSUNG SM-S947BZKDEUC S26+ 5G 12/256GB", "telefona", "celular"))
                .isGreaterThan(score("Telefon IP Grandstream GRP2602, 2 linja", "telefona", "celular"));
        assertThat(score("Kellëf për iPhone 17", "telefona", "kellef iphone"))
                .isGreaterThan(score("Apple iPhone 17 256GB", "telefona", "kellef iphone"));
    }

    @Test
    @DisplayName("a device line ranks the device before its keyboard or games")
    void devicesBeforePeripherals() {
        assertThat(score("Laptop Lenovo ThinkPad L14 14\" 8GB RAM", "laptope", "lenovo thinkpad"))
                .isGreaterThan(score("Tastierë Lenovo Thinkpad", "laptope", "lenovo thinkpad"));
        assertThat(score("PlayStation 5 Slim", "gaming", "plejstejshen 5"))
                .isGreaterThan(score("Videolojë Sony PlayStation 5 God of War", "gaming", "plejstejshen 5"));
        assertThat(score("Videolojë Sony PlayStation 5 God of War", "gaming", "loje ps5"))
                .isGreaterThan(score("PlayStation 5 Slim", "gaming", "loje ps5"));
        assertThat(score("PlayStation 5 Slim", "gaming", "ps5"))
                .isGreaterThan(score("Timon për PC, PlayStation 4 dhe PlayStation 5 Hori Apex", "gaming", "ps5"));
        assertThat(score("MacBook Air 13 M3", "laptope", "macbook air m4"))
                .isGreaterThan(score("Mbulese hard-shell për MacBook Air 15\" M2 M3 M4", "laptope", "macbook air m4"));
        assertThat(score("Laptop për gaming ASUS TUF A15", "laptope", "laptop gaming"))
                .isGreaterThan(score("HP 250 G10 15.6\" i5", "laptope", "laptop gaming"));
    }

    @Test
    @DisplayName("fshese robotike finds FSHESE ROBOT titles, not stick vacuums or plain vacuums")
    void robotVacuum() {
        assertThat(ProductSearch.tokens("fshese robotike")).containsExactly("fsheserobot");
        assertThat(ProductSearch.tokens("fshise robot")).containsExactly("fsheserobot");
        assertThat(score("FSHESE ROBOT ROWENTA X-PLORER SERIE 85", "pajisje-shtepiake", "fshese robotike"))
                .isGreaterThan(0);
        assertThat(score("Fshesë robotike Sencor SRV 1550WH, e Bardhë", "pajisje-shtepiake", "fshese robotike"))
                .isGreaterThan(0);
        assertThat(score("FSHESE ROBOT ROBOROCK Q7BF WHITE", "pajisje-shtepiake", "fshese robotike"))
                .isGreaterThan(score("THITHESE ELEKTRIKE SAMSUNG VCC4135S37", "pajisje-shtepiake",
                        "fshese robotike"));
        assertThat(score("FSHESE ROBOT ROWENTA X-PLORER SERIE 85", "pajisje-shtepiake", "fshese robotike"))
                .isGreaterThan(score(
                        "Fshesë robotike Bosch / Unlimited 7 BBS711W / Cordless Stick Vacuum",
                        "pajisje-shtepiake", "fshese robotike"));
    }

    @Test
    @DisplayName("Albanian endings stem so robotike matches robot in a title")
    void stemsAlbanianEndings() {
        assertThat(ProductSearch.patterns("robotike")).anyMatch(p -> p.contains("robot"));
        assertThat(score("FSHESE ROBOT ROWENTA", "pajisje-shtepiake", "robotike")).isGreaterThan(0);
        assertThat(score("Fshesë elektrike Rowenta", "pajisje-shtepiake", "fshesen")).isGreaterThan(0);
    }

    @Test
    @DisplayName("numbers match whole model numbers only")
    void numbersAreWholeWords() {
        assertThat(score("Apple iPhone 17 Pro 256GB", "telefona", "iphone 17"))
                .isGreaterThan(score("Apple iPhone 16 Pro 256GB", "telefona", "iphone 17"));
        assertThat(score("Samsung Galaxy S25 Ultra 12/256GB", "telefona", "s25 256gb"))
                .isGreaterThan(score("Samsung Galaxy S24 Ultra 12/512GB", "telefona", "s25 256gb"));
        assertThat(score("PC GAMING i7 RTX5070-12GB", "gaming", "5070"))
                .isGreaterThan(score("PC GAMING i7 RTX5060-8GB", "gaming", "5070"));
    }

    @Test
    @DisplayName("Serbian loanwords reach the Albanian store titles")
    void loanwords() {
        assertThat(score("Rrobalarëse Beko WUE 8622, 8kg", "pajisje-shtepiake", "vesh masin")).isGreaterThan(0);
        assertThat(score("Enëlarëse Gorenje GV62040", "pajisje-shtepiake", "sudomasina")).isGreaterThan(0);
        assertThat(score("Fshesë elektrike Rowenta", "pajisje-shtepiake", "usisivac")).isGreaterThan(0);
        assertThat(score("Kufje JBL Tune 670NC", "telefona", "slusalke")).isGreaterThan(0);
        assertThat(score("Frigorifer Beko RCNA406", "pajisje-shtepiake", "frizh")).isGreaterThan(0);
        assertThat(score("Televizor Samsung 55\" QLED", "televizore", "smart tv")).isGreaterThan(0);
    }

    @Test
    @DisplayName("a word no title uses is swapped for the closest title word")
    void correctsTypos() {
        ProductSearch.Parsed parsed = ProductSearch.correct(ProductSearch.parse("lenvo thinkpad"),
                Map.of("lenovo", 400, "thinkpad", 60, "lento", 1));
        assertThat(parsed.terms()).extracting(ProductSearch.Term::word).containsExactly("lenovo", "thinkpad");
        assertThat(ProductSearch.patterns("shtepiz")).contains("% pc gaming%", "% gaming pc%");
        assertThat(List.of(ProductSearch.parse("ajfon").terms().getFirst().spellings())).isNotEmpty();
    }
}
