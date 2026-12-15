import type { ProductOffer } from "@/lib/types";

/**
 * One stable id per product: the oldest in-stock listing. Linking to the
 * cheapest store instead would move the URL every time prices change.
 */
export function productId(offers: ProductOffer[], fallback?: number): number | undefined {
  const pool = offers.some((offer) => offer.inStock)
    ? offers.filter((offer) => offer.inStock)
    : offers;
  if (pool.length === 0) return fallback;
  return Math.min(...pool.map((offer) => offer.id));
}

/** A card is only worth showing when at least two stores have the product in stock. */
export function isComparable(offers: ProductOffer[]): boolean {
  return new Set(offers.filter((offer) => offer.inStock).map((offer) => offer.providerSlug)).size >= 2;
}

export function productPath(offers: ProductOffer[], fallback?: number): string | null {
  const id = productId(offers, fallback);
  return id == null ? null : `/produkti/${id}`;
}
