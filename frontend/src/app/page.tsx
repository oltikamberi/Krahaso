import type { Metadata } from "next";
import { CategoryNavBar } from "@/components/category-nav-bar";
import { HomeHero } from "@/components/home-hero";
import { ProductList } from "@/components/product-list";
import { StatsStrip } from "@/components/stats-strip";
import { JsonLd } from "@/components/json-ld";
import { getProductsFresh } from "@/lib/api";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { productsPerPage } from "@/lib/product-grid";
import { buildPageMetadata, itemListJsonLd } from "@/lib/seo";
import type { PageResponse, GroupedProduct } from "@/lib/types";

const EMPTY_PAGE: PageResponse<GroupedProduct> = {
  items: [],
  page: 0,
  totalPages: 0,
  totalItems: 0,
};

function savingsAmount(product: GroupedProduct): number {
  const offers = product.offers
    .filter((o) => o.inStock)
    .sort((a, b) => a.price - b.price);
  if (offers.length < 2) return 0;
  return offers[offers.length - 1].price - offers[0].price;
}

/** Medium–high savings: skip weak deals and extreme top outliers. */
function pickHeroDeals(items: GroupedProduct[], limit = 8): GroupedProduct[] {
  const ranked = [...items]
    .map((product) => ({ product, savings: savingsAmount(product) }))
    .filter(({ savings }) => savings >= 15)
    .sort((a, b) => a.savings - b.savings);

  if (ranked.length === 0) return [];

  // Drop the cheapest ~30% and the most extreme ~15% at the top
  const dropLow = Math.floor(ranked.length * 0.3);
  const dropHigh = Math.max(1, Math.floor(ranked.length * 0.15));
  const band = ranked.slice(dropLow, Math.max(dropLow + 1, ranked.length - dropHigh));

  // Prefer the higher end of that band
  return band
    .slice(-limit)
    .reverse()
    .map(({ product }) => product);
}

/** Always pull the live catalog — a frozen ISR snapshot hid products after the first deploy. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: dict.seo.homeTitle,
    description: dict.seo.homeDescription,
    path: "/",
  });
}

export default async function HomePage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  let products = EMPTY_PAGE;
  let deals: GroupedProduct[] = [];
  const pageSize = productsPerPage("home");
  const listFilters = { sort: "best", size: String(pageSize) };

  try {
    products = await getProductsFresh({ page: "0", ...listFilters });
    deals = pickHeroDeals(products.items);
  } catch {
    /* API offline */
  }

  return (
    <div>
      <JsonLd
        data={itemListJsonLd(
          locale,
          deals.map((deal) => ({
            name: deal.name,
            path: `/produkti/${deal.offers.find((offer) => offer.inStock)?.id ?? ""}`,
          })).filter((item) => !item.path.endsWith("/")),
        )}
      />
      <HomeHero deals={deals} />
      {/* Phone: categories sit just above the stats/info strip */}
      <CategoryNavBar className="md:hidden" />
      <StatsStrip />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        {products.items.length > 0 ? (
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
            <ProductList initial={products} filters={listFilters} variant="home" />
          </>
        ) : (
          <div className="py-24 text-center">
            <p className="mb-1 text-lg font-semibold" style={{ color: "var(--foreground)" }}>
              {dict.home.emptyTitle}
            </p>
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              {dict.home.emptyBody}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
