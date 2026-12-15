"use client";

import FramerCarousel, {
  type FramerCarouselItem,
} from "@/components/ui/framer-normal-carousel";
import { useLocale } from "@/components/locale-link";
import { formatPrice } from "@/lib/api";
import { withLocale } from "@/lib/i18n";
import { upgradeImageUrl } from "@/lib/image-url";
import { isComparable, productPath } from "@/lib/product-path";
import type { GroupedProduct } from "@/lib/types";

const IMAGE_PRIORITY: Record<string, number> = {
  gjirafa50: 0,
  buton: 1,
  aztech: 2,
  foleja: 3,
  startech24: 4,
  neptun: 9,
};

function stockOffers(product: GroupedProduct) {
  return product.offers.filter((o) => o.inStock).sort((a, b) => a.price - b.price);
}

function savingsFor(product: GroupedProduct): number {
  const offers = stockOffers(product);
  if (offers.length < 2) return 0;
  return offers[offers.length - 1].price - offers[0].price;
}

function pickImageUrl(product: GroupedProduct): string | null {
  const fromOffers = [...product.offers]
    .filter((o) => o.imageUrl)
    .sort(
      (a, b) =>
        (IMAGE_PRIORITY[a.providerSlug] ?? 5) -
        (IMAGE_PRIORITY[b.providerSlug] ?? 5),
    );
  return fromOffers[0]?.imageUrl ?? product.imageUrl ?? null;
}

function toSlides(deals: GroupedProduct[], locale: "sq" | "en"): FramerCarouselItem[] {
  return deals.flatMap((product) => {
    const imageUrl = upgradeImageUrl(pickImageUrl(product), "card");
    const lowest = stockOffers(product)[0];
    if (!imageUrl || !lowest || !isComparable(product.offers)) return [];

    const savings = savingsFor(product);
    return [
      {
        id: product.matchKey,
        url: imageUrl,
        title: product.name,
        href: withLocale(locale, productPath(product.offers) ?? `/produkti/${lowest.id}`),
        subtitle: formatPrice(product.lowestPrice, product.currency),
        badge: `${locale === "en" ? "Save" : "Kurseni"} ${formatPrice(savings, product.currency)}`,
      },
    ];
  });
}

export function DealSlider({ deals }: { deals: GroupedProduct[] }) {
  const locale = useLocale();
  const slides = toSlides(deals, locale);
  if (slides.length === 0) return null;

  return (
    <FramerCarousel
      slides={slides}
      autoPlayMs={4500}
      className="p-0"
      heightClassName="h-[280px] sm:h-[300px] md:h-[340px]"
    />
  );
}
