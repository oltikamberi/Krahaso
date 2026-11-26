"use client";

import { CategoryNavBar } from "@/components/category-nav-fallback";
import { HomeHero } from "@/components/home-hero";
import { ProductList } from "@/components/product-list";
import { StatsStrip } from "@/components/stats-strip";
import { useLocale } from "@/components/locale-link";
import { homeCatalogKey, useCatalogSnapshot } from "@/lib/catalog-cache";
import { pickHeroDeals } from "@/lib/deals";
import { getDictionary } from "@/lib/i18n";
import { productsPerPage } from "@/lib/product-grid";
import type { GroupedProduct, PageResponse } from "@/lib/types";

const EMPTY_PAGE: PageResponse<GroupedProduct> = {
  items: [],
  page: 0,
  totalPages: 0,
  totalItems: 0,
};

export function HomeCatalog({
  products,
}: {
  products: PageResponse<GroupedProduct> | null;
}) {
  const shown = useCatalogSnapshot(homeCatalogKey(), products);
  const locale = useLocale();
  const dict = getDictionary(locale);
  const page = shown ?? EMPTY_PAGE;
  const deals = pickHeroDeals(page.items);
  const listFilters = { sort: "best", size: String(productsPerPage("home")) };
  const ready = shown !== null;

  return (
    <div>
      <HomeHero deals={deals} />
      <CategoryNavBar />
      <StatsStrip />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        {page.items.length > 0 ? (
          <>
            <div className="mb-4 sm:mb-6">
              <h2
                className="text-lg font-bold tracking-tight sm:text-xl"
                style={{ color: "var(--heading)" }}
              >
                {dict.home.listTitle}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: "var(--muted-foreground)" }}>
                {dict.home.listSubtitle}
              </p>
            </div>
            <ProductList initial={page} filters={listFilters} variant="home" />
          </>
        ) : ready ? (
          <div className="py-24 text-center">
            <p className="mb-1 text-lg font-semibold" style={{ color: "var(--foreground)" }}>
              {dict.home.emptyTitle}
            </p>
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              {dict.home.emptyBody}
            </p>
          </div>
        ) : (
          <div className="min-h-[40vh]" />
        )}
      </div>
    </div>
  );
}
