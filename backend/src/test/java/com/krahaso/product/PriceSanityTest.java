package com.krahaso.product;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PriceSanityTest {

    @Test
    @DisplayName("a thousands-separator miss does not become the cheapest offer")
    void dropsCollapsedThousands() {
        List<Product> kept = PriceSanity.withoutImplausibleLows(List.of(
                priced("199.90"),
                priced("3422.00"),
                priced("3899.50")));

        assertThat(kept).extracting(product -> product.getCurrentPrice().toPlainString())
                .containsExactly("3422.00", "3899.50");
    }

    @Test
    @DisplayName("a real discount near the other stores stays")
    void keepsARealDiscount() {
        List<Product> kept = PriceSanity.withoutImplausibleLows(List.of(
                priced("2799.00"),
                priced("3199.90"),
                priced("3422.00")));

        assertThat(kept).hasSize(3);
    }

    private static Product priced(String amount) {
        Product product = new Product();
        product.setCurrentPrice(new BigDecimal(amount));
        return product;
    }
}
