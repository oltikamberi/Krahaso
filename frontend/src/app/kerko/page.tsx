import type { Metadata } from "next";
import { CategoryNavBar } from "@/components/category-nav-bar";
import { SearchProductList } from "@/components/search-product-list";
import { searchProducts } from "@/lib/api";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { Search } from "lucide-react";

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { q } = await searchParams;
  const query = q?.trim();
  return buildPageMetadata({
    locale,
    title: query ? `${query} — ${dict.search.title} | ${SITE_NAME}` : dict.seo.searchTitle,
    description: dict.seo.searchDescription,
    path: "/kerko",
    index: false,
  });
}

export default async function SearchPage({ searchParams }: PageProps) {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  let products: Awaited<ReturnType<typeof searchProducts>> = [];

  try {
    products = query ? await searchProducts(query) : [];
  } catch {
    products = [];
  }

  return (
    <div>
      <CategoryNavBar className="md:hidden" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--foreground)" }}>
            {dict.search.title}
          </h1>
          <p className="mt-1 font-mono text-sm" style={{ color: "var(--muted-foreground)" }}>
            {query ? (
              <>&quot;{query}&quot;</>
            ) : (
              dict.search.emptyQuery
            )}
          </p>
        </div>

        {products.length === 0 && query ? (
          <div className="py-24 text-center">
            <Search
              className="mx-auto mb-4 h-12 w-12"
              style={{ color: "var(--muted-foreground)", opacity: 0.3 }}
            />
            <p className="mb-1 text-lg font-semibold" style={{ color: "var(--foreground)" }}>
              {dict.search.emptyTitle}
            </p>
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              {dict.search.emptyBody}
            </p>
          </div>
        ) : products.length > 0 ? (
          <SearchProductList products={products} />
        ) : null}
      </div>
    </div>
  );
}
