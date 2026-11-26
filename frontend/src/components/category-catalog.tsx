"use client";

import { Suspense } from "react";
import { CategoryNavBar } from "@/components/category-nav-fallback";
import { FiltersForm } from "@/components/filters-form";
import { MobileFilters } from "@/components/mobile-filters";
import { ProductList } from "@/components/product-list";
import { useLocale } from "@/components/locale-link";
import { categoryCatalogKey, useCatalogSnapshot, CATALOG_PAGE_SIZE } from "@/lib/catalog-cache";
import { categorySeo, getDictionary } from "@/lib/i18n";
import type { GroupedProduct, PageResponse } from "@/lib/types";

const EMPTY_PAGE: PageResponse<GroupedProduct> = {
  items: [],
  page: 0,
  totalPages: 0,
  totalItems: 0,
};

export function CategoryCatalog({
  slug,
  sort = "best",
  minPrice,
  maxPrice,
  inStock,
  products,
  filtered = false,
}: {
  slug: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: string;
  products: PageResponse<GroupedProduct> | null;
  /** Filtered URLs are not the prefetched list, so do not flash the default grid. */
  filtered?: boolean;
}) {
  const cacheKey = categoryCatalogKey(slug, sort);
  const cached = useCatalogSnapshot(filtered ? `${cacheKey}|skip` : cacheKey, filtered ? null : products);
  const shown = filtered ? products : products ?? cached;
  const ready = shown !== null;
  const page = shown ?? EMPTY_PAGE;
  const locale = useLocale();
  const dict = getDictionary(locale);
  const seo = categorySeo(locale, slug);
  const listFilters = {
    category: slug,
    sort,
    minPrice,
    maxPrice,
    inStock,
    size: CATALOG_PAGE_SIZE,
  };

  return (
    <div>
      <CategoryNavBar />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--foreground)" }}>
              {seo?.name ?? slug}
            </h1>
            {seo?.intro ? (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                {seo.intro}
              </p>
            ) : null}
          </div>
          <Suspense>
            <MobileFilters />
          </Suspense>
        </div>

        <div className="flex gap-8">
          <aside className="hidden w-56 shrink-0 lg:block">
            <div
              className="rounded-lg p-4"
              style={{ backgroundColor: "var(--secondary)", border: "1px solid var(--border)" }}
            >
              <Suspense>
                <FiltersForm />
              </Suspense>
            </div>
          </aside>

          <div className="flex-1">
            {page.items.length > 0 ? (
              <ProductList
                key={`${slug}-${sort}-${minPrice ?? ""}-${maxPrice ?? ""}-${inStock ?? ""}`}
                initial={page}
                filters={listFilters}
                variant="category"
              />
            ) : ready ? (
              <div className="py-24 text-center">
                <p className="mb-1 text-lg font-semibold" style={{ color: "var(--foreground)" }}>
                  {dict.category.emptyTitle}
                </p>
                <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                  {dict.category.emptyBody}
                </p>
              </div>
            ) : (
              <div className="min-h-[40vh]" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
