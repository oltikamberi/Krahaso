package com.krahaso.product;

import com.krahaso.product.dto.GroupedProductDto;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class CatalogMerchandisingTest {

    private static final Instant TODAY = Instant.parse("2026-12-01T00:00:00Z");

    @Test
    @DisplayName("the same chassis stays one family across cpu and storage")
    void familyCollapsesVariants() {
        assertThat(family(
                "Laptop Dell Pro 15 Essential PV15250, 15.6\", Intel Core i7-1355U, 16GB RAM, 512GB SSD, Intel UHD Graphics, i zi"
        )).isEqualTo(family(
                "Laptop Dell Pro 15 Essential PV15250, 15.6\", Intel Core 3-100U, 8GB RAM, 512GB SSD, Intel UHD"
        )).isEqualTo(family(
                "Laptop Dell Pro 15 Essential PV15250,15.6\", Intel Core i5-1334U, 16GB RAM, 512GB SSD, Intel"
        ));

        assertThat(family("TELEFON SAMSUNG GALAXY A27 5G | 6.7\" 6GB 128GB BLUE"))
                .isEqualTo(family("TELEFON SAMSUNG GALAXY A27 5G | 6.7\" 8GB 256GB BLACK"));
    }

    @Test
    @DisplayName("different models stay different families")
    void familyKeepsDistinctModels() {
        assertThat(family("Monitor Dell Alienware AW2524HF, 24.5\", FullHD, i zi"))
                .isNotEqualTo(family("Gaming Monitor DELL AW3225QF, 31.5\", 4K OLED, 240Hz"));
        assertThat(family("Apple iPhone 17 - white - 5G smartphone - 256 GB - GSM"))
                .isNotEqualTo(family("Apple iPhone 17 Pro Max - silver - 5G smartphone - 256 GB - GSM"))
                .isNotEqualTo(family("Telefon Apple iPhone Air, 512GB, Sky Blue"));
        assertThat(family("Samsung Galaxy A17 - black - 4G smartphone - 128 GB - GSM"))
                .isNotEqualTo(family("TELEFON SAMSUNG GALAXY A27 5G | 6.7\" 6GB 128GB BLUE"));
    }

    @Test
    @DisplayName("home first row mixes categories and splits the three Dell configs")
    void homeRowMixesTheLiveCatalog() {
        List<CatalogMerchandising.Card> cards = new ArrayList<>();
        cards.add(card("gaming", "Monitor", 6, "Monitor Dell Alienware AW2524HF, 24.5\", FullHD, i zi"));
        cards.add(card("laptope", "Laptop", 6, "Laptop Dell Pro 15 Essential PV15250, 15.6\", Intel Core i7-1355U, 16GB RAM, 512GB SSD, Intel UHD Graphics, i zi"));
        cards.add(card("laptope", "Laptop", 4, "Laptop Dell Pro 15 Essential PV15250, 15.6\", Intel Core 3-100U, 8GB RAM, 512GB SSD, Intel UHD"));
        cards.add(card("laptope", "Laptop", 4, "Laptop Dell Pro 15 Essential PV15250,15.6\", Intel Core i5-1334U, 16GB RAM, 512GB SSD, Intel"));
        cards.add(card("gaming", "Gaming", 4, "Gaming Monitor DELL AW3225QF, 31.5\", 4K OLED, 240Hz"));
        cards.add(card("telefona", "Apple", 4, "Apple iPhone 17 - white - 5G smartphone - 256 GB - GSM"));
        cards.add(card("telefona", "Telefon", 4, "Telefon Apple iPhone Air, 512GB, Sky Blue"));
        cards.add(card("telefona", "Apple", 4, "Apple iPhone 17 Pro Max - silver - 5G smartphone - 256 GB - GSM"));
        cards.add(card("pajisje-shtepiake", "Tenxhere", 3, "Tenxhere Dixhitale për Konservim dhe Sterilizim Sencor SPP 3200SS"));
        cards.add(card("televizore", "Televizor", 3, "Televizor LED SAMSUNG UE55U8072HUXXH, 55\", 4K UHD, i zi"));

        List<GroupedProductDto> arranged = CatalogMerchandising.arrange(cards);

        assertThat(arranged.subList(0, 4))
                .extracting(GroupedProductDto::categorySlug)
                .doesNotHaveDuplicates();
        assertThat(families(arranged.subList(0, 4))).doesNotHaveDuplicates();

        List<Integer> dells = indexesOf(arranged, "pv15250");
        assertThat(dells).hasSize(3);
        assertThat(dells.getFirst()).isLessThan(4);
        assertThat(dells.get(1)).isGreaterThanOrEqualTo(4);
        for (int i = 0; i < dells.size(); i++) {
            for (int j = i + 1; j < dells.size(); j++) {
                assertThat(dells.get(j) - dells.get(i)).isGreaterThan(1);
            }
        }
    }

    @Test
    @DisplayName("a product sold in many stores stays above one that was only just added")
    void comparisonQualityBeatsPureRecency() {
        List<CatalogMerchandising.Card> cards = List.of(
                card("laptope", "Laptop", 2, "Laptop Lenovo IdeaPad IP32050, 15.6\", 16GB RAM", TODAY),
                card("gaming", "Monitor", 6, "Monitor Dell Alienware AW2524HF, 24.5\", FullHD", TODAY.minus(60, ChronoUnit.DAYS)),
                card("telefona", "Apple", 4, "Apple iPhone 17 - white - 5G smartphone - 256 GB", TODAY),
                card("telefona", "Apple", 4, "Apple iPhone 17 Pro Max - silver - 5G smartphone - 256 GB", TODAY.minus(40, ChronoUnit.DAYS))
        );

        List<GroupedProductDto> arranged = CatalogMerchandising.arrange(cards);

        assertThat(arranged.getFirst().name()).contains("AW2524HF");
        assertThat(indexOfName(arranged, "IdeaPad")).isGreaterThan(indexOfName(arranged, "iPhone 17 -"));
        assertThat(indexOfName(arranged, "iPhone 17 -")).isLessThan(indexOfName(arranged, "iPhone 17 Pro Max"));
    }

    @Test
    @DisplayName("the current iPhone generation takes the phone slot ahead of older phones")
    void newestIphoneRanksAboveOtherPhones() {
        List<CatalogMerchandising.Card> cards = List.of(
                card("laptope", "Laptop", 4, "Laptop Dell Pro 15 Essential PV15250, 15.6\", Intel Core i7-1355U, 16GB RAM"),
                card("gaming", "Monitor", 4, "Monitor Dell Alienware AW2524HF, 24.5\", FullHD, i zi"),
                card("televizore", "Televizor", 3, "Televizor LED SAMSUNG UE55U8072HUXXH, 55\", 4K UHD"),
                card("telefona", "Xiaomi", 2, "Telefon Xiaomi REDMI Note 17 Pro 5G Black 8/512GB"),
                card("telefona", "Apple", 2, "IPHONE 18 PRO 256GB BLACK"),
                card("telefona", "Apple", 2, "IPHONE 18 PRO MAX 256GB BLACK"),
                card("telefona", "Apple", 2, "Apple iPhone 15 - blue - 5G smartphone - 128GB - GSM"),
                card("telefona", "Cover", 2, "COVER HISHELL WITH MAGSAFE IPHONE 18 PRO MAX CHERRY RED")
        );

        List<GroupedProductDto> arranged = CatalogMerchandising.arrange(cards);

        assertThat(arranged.get(3).name()).contains("18 PRO");
        assertThat(indexOfName(arranged, "18 PRO")).isLessThan(indexOfName(arranged, "REDMI"));
        assertThat(indexOfName(arranged, "18 PRO")).isLessThan(indexOfName(arranged, "iPhone 15"));
        assertThat(indexOfName(arranged, "18 PRO")).isLessThan(indexOfName(arranged, "COVER"));
        assertThat(arranged.getFirst().categorySlug()).isEqualTo("laptope");
    }

    @Test
    @DisplayName("a gaming page keeps a chair and accessories ahead of the extra monitors")
    void gamingPageKeepsChairsAndAccessories() {
        List<GroupedProductDto> savingsOrder = List.of(
                product("gaming", "Monitor Dell Alienware AW2723DF, 27\", WQHD"),
                product("gaming", "Monitor Dell Alienware AW2524HF, 24.5\", FullHD"),
                product("gaming", "Monitor AOC 25G3ZM/BK, 24.5\", FullHD"),
                product("gaming", "Laptop gaming MSI Cyborg A17"),
                product("gaming", "Monitor Gaming Samsung 25\" LS25BG400EUXEN"),
                product("gaming", "Gaming Monitor DELL AW3225QF, 31.5\""),
                product("gaming", "Monitor Gaming Xiaomi 34\" G34WQi"),
                product("gaming", "Monitor AOC 24.5\" 25G4SXU"),
                product("gaming", "Karrige Trust Gaming GXT708R, e zezë/ kuqe"),
                product("gaming", "Kufje HyperX Cloud III, të zeza"),
                product("gaming", "Tastierë HAVIT KB902L"),
                product("gaming", "Tavolinë gaming Huzaro Hero 1.9"),
                product("gaming", "Desktop Gaming PC Ryzen 7")
        );

        List<GroupedProductDto> mixed = CatalogMerchandising.withGamingGear(savingsOrder);

        assertThat(mixed.getFirst().name()).contains("AW2723DF");
        assertThat(mixed.subList(0, 8))
                .extracting(CatalogMerchandising::gear)
                .contains(
                        CatalogMerchandising.Gear.CHAIR,
                        CatalogMerchandising.Gear.TABLE,
                        CatalogMerchandising.Gear.ACCESSORY);
        assertThat(mixed.subList(0, 8).stream().filter(item -> CatalogMerchandising.gear(item) == CatalogMerchandising.Gear.ACCESSORY))
                .hasSize(2);
        assertThat(CatalogMerchandising.gear(product("gaming", "Desktop Gaming PC Ryzen 7")))
                .isEqualTo(CatalogMerchandising.Gear.OTHER);
        assertThat(mixed).extracting(GroupedProductDto::name)
                .containsExactlyInAnyOrderElementsOf(savingsOrder.stream().map(GroupedProductDto::name).toList());
    }

    @Test
    @DisplayName("the home page keeps a chair and an accessory without moving a phone")
    void homePageKeepsAChairAndAnAccessory() {
        List<GroupedProductDto> page = new ArrayList<>();
        page.add(product("laptope", "Laptop Dell Pro 15"));
        page.add(product("gaming", "Monitor Dell Alienware AW2524HF"));
        page.add(product("televizore", "Televizor Samsung 75"));
        page.add(product("telefona", "iPhone 18 Pro 256GB"));
        page.add(product("gaming", "Monitor AOC 25G3ZM"));
        page.add(product("gaming", "Monitor Gaming Xiaomi 34 G34WQi"));
        page.add(product("gaming", "Monitor ASUS TUF VG249Q5A"));
        for (int i = page.size(); i < 24; i++) {
            page.add(product("televizore", "Televizor filler " + i));
        }
        page.add(product("gaming", "Kufje HyperX Cloud III"));
        page.add(product("gaming", "Karrige Trust Gaming GXT708R"));
        page.add(product("gaming", "Tavolinë gaming Huzaro Hero 1.9"));

        List<GroupedProductDto> mixed = CatalogMerchandising.withHomeGamingGear(page);

        assertThat(mixed.getFirst().name()).contains("Laptop Dell");
        assertThat(mixed.get(1).name()).contains("AW2524HF");
        assertThat(mixed.get(3).name()).contains("iPhone 18");
        assertThat(mixed.subList(0, 24))
                .extracting(CatalogMerchandising::gear)
                .contains(
                        CatalogMerchandising.Gear.CHAIR,
                        CatalogMerchandising.Gear.TABLE,
                        CatalogMerchandising.Gear.ACCESSORY);
    }

    @Test
    @DisplayName("among products with the same number of stores, the newer one ranks higher")
    void newerWinsWhenComparisonsAreEqual() {
        List<CatalogMerchandising.Card> cards = List.of(
                card("telefona", "Apple", 4, "Apple iPhone 17 Pro Max - silver - 5G smartphone - 256 GB", TODAY.minus(30, ChronoUnit.DAYS)),
                card("telefona", "Apple", 4, "Apple iPhone 17 - white - 5G smartphone - 256 GB", TODAY)
        );

        List<GroupedProductDto> arranged = CatalogMerchandising.arrange(cards);

        assertThat(arranged.getFirst().name()).contains("iPhone 17 -");
    }

    private static List<String> families(List<GroupedProductDto> products) {
        return products.stream().map(CatalogMerchandising::familyKey).toList();
    }

    private static int indexOfName(List<GroupedProductDto> products, String needle) {
        return indexesOf(products, needle.toLowerCase()).getFirst();
    }

    private static List<Integer> indexesOf(List<GroupedProductDto> products, String needle) {
        List<Integer> indexes = new ArrayList<>();
        for (int i = 0; i < products.size(); i++) {
            if (products.get(i).name().toLowerCase().contains(needle)) {
                indexes.add(i);
            }
        }
        return indexes;
    }

    private static GroupedProductDto product(String category, String name) {
        return card(category, "Brand", 2, name).product();
    }

    private static String family(String name) {
        return CatalogMerchandising.familyKey(card("x", "x", 2, name).product());
    }

    private static CatalogMerchandising.Card card(String category, String brand, int offers, String name) {
        return card(category, brand, offers, name, TODAY);
    }

    private static CatalogMerchandising.Card card(
            String category, String brand, int offers, String name, Instant addedAt) {
        return new CatalogMerchandising.Card(
                new GroupedProductDto("k-" + name, name, brand, null, category, new BigDecimal("100"), "EUR", offers, List.of()),
                addedAt);
    }
}
