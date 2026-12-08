import type { Metadata } from "next";
import { HomeCatalog } from "@/components/home-catalog";
import { JsonLd } from "@/components/json-ld";
import { getProducts } from "@/lib/api";
import { pickHeroDeals } from "@/lib/deals";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { productsPerPage } from "@/lib/product-grid";
import { productPath } from "@/lib/product-path";
import { buildPageMetadata, itemListJsonLd } from "@/lib/seo";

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
  const pageSize = productsPerPage("home");
  let products: Awaited<ReturnType<typeof getProducts>> | null = null;
  try {
    products = await getProducts({ page: "0", sort: "best", size: String(pageSize) });
  } catch {
    /* API offline — the cached list can still render */
  }
  const deals = pickHeroDeals(products?.items ?? []);

  return (
    <>
      <JsonLd
        data={itemListJsonLd(
          locale,
          deals.flatMap((deal) => {
            const path = productPath(deal.offers);
            return path ? [{ name: deal.name, path }] : [];
          }),
        )}
      />
      <HomeCatalog products={products} />
    </>
  );
}
