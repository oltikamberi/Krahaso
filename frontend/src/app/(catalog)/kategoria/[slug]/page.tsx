import type { Metadata } from "next";
import { CategoryCatalog } from "@/components/category-catalog";
import { JsonLd } from "@/components/json-ld";
import { getCategories, getProducts } from "@/lib/api";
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
  const sort = filters.sort ?? "best";
  const filtered = Boolean(
    filters.minPrice ||
      filters.maxPrice ||
      filters.inStock ||
      (filters.sort && filters.sort !== "best") ||
      (filters.page && filters.page !== "0" && filters.page !== "1"),
  );
  const pageSize = productsPerPage("category");
  const listFilters = {
    category: slug,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    inStock: filters.inStock,
    sort,
    page: "0",
    size: String(pageSize),
  };

  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  let products: Awaited<ReturnType<typeof getProducts>> | null = null;

  try {
    [categories, products] = await Promise.all([
      getCategories(),
      getProducts(listFilters),
    ]);
  } catch {
    // Backend offline — keep a prefetched list if the browser already has one
  }

  const category = categories.find((entry) => entry.slug === slug);

  return (
    <>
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
          items: (products?.items ?? [])
            .slice(0, 20)
            .map((product) => ({
              name: product.name,
              path: `/produkti/${product.offers.find((offer) => offer.inStock)?.id ?? ""}`,
            }))
            .filter((item) => !item.path.endsWith("/")),
        })}
      />
      <CategoryCatalog
        slug={slug}
        sort={sort}
        minPrice={filters.minPrice}
        maxPrice={filters.maxPrice}
        inStock={filters.inStock}
        products={products}
        filtered={filtered}
      />
    </>
  );
}
