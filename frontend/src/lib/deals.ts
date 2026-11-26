import type { GroupedProduct } from "@/lib/types";

function savingsAmount(product: GroupedProduct): number {
  const offers = product.offers
    .filter((offer) => offer.inStock)
    .sort((a, b) => a.price - b.price);
  if (offers.length < 2) return 0;
  return offers[offers.length - 1].price - offers[0].price;
}

/** Medium–high savings: skip weak deals and extreme top outliers. */
export function pickHeroDeals(items: GroupedProduct[], limit = 8): GroupedProduct[] {
  const ranked = [...items]
    .map((product) => ({ product, savings: savingsAmount(product) }))
    .filter(({ savings }) => savings >= 15)
    .sort((a, b) => a.savings - b.savings);

  if (ranked.length === 0) return [];

  const dropLow = Math.floor(ranked.length * 0.3);
  const dropHigh = Math.max(1, Math.floor(ranked.length * 0.15));
  const band = ranked.slice(dropLow, Math.max(dropLow + 1, ranked.length - dropHigh));

  return band
    .slice(-limit)
    .reverse()
    .map(({ product }) => product);
}
