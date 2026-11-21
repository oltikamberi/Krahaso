import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryNavBar } from "@/components/category-nav-bar";
import { FiltersForm } from "@/components/filters-form";
import { MobileFilters } from "@/components/mobile-filters";
import { ProductList } from "@/components/product-list";
import { JsonLd } from "@/components/json-ld";
import { getCategories, getProductsFresh } from "@/lib/api";
import { categorySeo, getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { productsPerPage } from "@/lib/product-grid";
import { breadcrumbJsonLd, buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    sort?: string;
    page?: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const filters = await searchParams;
  const locale = await getLocale();
  const seo = categorySeo(locale, slug);
  const dict = getDictionary(locale);
  const filtered = Boolean(
    filters.minPrice ||
      filters.maxPrice ||
      filters.inStock ||
      (filters.sort && filters.sort !== "best") ||
      (filters.page && filters.page !== "0" && filters.page !== "1"),
  );
  return buildPageMetadata({
    locale,
    title: seo?.title ?? `${slug} | ${dict.seo.categoryFallbackTitle}`,
    description: seo?.description ?? dict.seo.homeDescription,
    path: `/kategoria/${slug}`,
    index: !filtered,
  });
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const seo = categorySeo(locale, slug);
  const filters = await searchParams;
  const pageSize = productsPerPage("category");
  const listFilters = {
    category: slug,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStock: filters.inStock,
    sort: filters.sort ?? "best",
    size: String(pageSize),
  };

  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  let products: Awaited<ReturnType<typeof getProductsFresh>> = {
    items: [],
    page: 0,
    totalPages: 0,
    totalItems: 0,
  };

  try {
    [categories, products] = await Promise.all([
      getCategories(),
      getProductsFresh({ ...listFilters, page: "0" }),
    ]);
  } catch {
    // Backend offline
  }

  const category = categories.find((entry) => entry.slug === slug);

  return (
    <div>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.product.home, path: "/" },
          { name: seo?.name ?? category?.name ?? slug, path: `/kategoria/${slug}` },
        ])}
      />
      <JsonLd
        data={collectionPageJsonLd(locale, {
          name: seo?.name ?? category?.name ?? slug,
          description: seo?.description ?? dict.seo.homeDescription,
          path: `/kategoria/${slug}`,
          items: products.items
            .slice(0, 20)
            .map((product) => ({
              name: product.name,
              path: `/produkti/${product.offers.find((offer) => offer.inStock)?.id ?? ""}`,
            }))
            .filter((item) => !item.path.endsWith("/")),
        })}
      />
      <CategoryNavBar className="md:hidden" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--foreground)" }}>
              {seo?.name ?? category?.name ?? slug}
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
            {products.items.length === 0 ? (
              <div className="py-24 text-center">
                <p className="mb-1 text-lg font-semibold" style={{ color: "var(--foreground)" }}>
                  {dict.category.emptyTitle}
                </p>
                <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                  {dict.category.emptyBody}
                </p>
              </div>
            ) : (
              <ProductList
                key={`${slug}-${filters.minPrice}-${filters.maxPrice}-${filters.inStock}-${filters.sort}`}
                initial={products}
                filters={listFilters}
                variant="category"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
