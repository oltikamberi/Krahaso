package com.krahaso.product;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Drops an offer whose price cannot be the same product as the other stores.
 * 75Mall's {@code 3,199<sup>90</sup>} was stored as €199.90 and then shown as
 * €3,699 cheaper than the same MacBook. A real sale stays; a price below 40%
 * of the other stores does not.
 */
final class PriceSanity {

    private static final BigDecimal MIN_RATIO = new BigDecimal("0.40");

    private PriceSanity() {
    }

    static List<Product> withoutImplausibleLows(List<Product> offers) {
        List<Product> remaining = new ArrayList<>(offers);
        boolean removed = true;
        while (removed && remaining.size() >= 2) {
            removed = false;
            remaining.sort(Comparator.comparing(Product::getCurrentPrice));
            Product cheapest = remaining.getFirst();
            BigDecimal reference = median(remaining.subList(1, remaining.size()));
            if (reference.signum() <= 0) {
                break;
            }
            if (cheapest.getCurrentPrice().compareTo(reference.multiply(MIN_RATIO)) < 0) {
                remaining.removeFirst();
                removed = true;
            }
        }
        return remaining;
    }

    private static BigDecimal median(List<Product> offers) {
        List<BigDecimal> prices = offers.stream()
                .map(Product::getCurrentPrice)
                .sorted()
                .toList();
        int mid = prices.size() / 2;
        if (prices.size() % 2 == 1) {
            return prices.get(mid);
        }
        return prices.get(mid - 1).add(prices.get(mid)).divide(new BigDecimal("2"), 2, RoundingMode.HALF_UP);
    }
}
