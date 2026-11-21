import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink, ImageOff } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { CategoryNavBar } from "@/components/category-nav-bar";
import { LocaleLink } from "@/components/locale-link";
import { JsonLd } from "@/components/json-ld";
import { formatPrice, getProduct } from "@/lib/api";
import { categorySeo, getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { upgradeImageUrl } from "@/lib/image-url";
import { PriceComparisonStack } from "@/components/price-comparison-stack";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  productJsonLd,
  productSeo,
} from "@/lib/seo";
import type { ProductDetail, ProductOffer } from "@/lib/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

function stockOffers(product: ProductDetail): ProductOffer[] {
  return (
    product.offers && product.offers.length > 0
      ? product.offers
      : product.inStock
        ? [
            {
              id: product.id,
              providerName: product.providerName,
              providerSlug: product.providerSlug,
              price: product.price,
              currency: product.currency,
              inStock: product.inStock,
              productUrl: product.productUrl,
            },
          ]
        : []
  )
    .filter((offer) => offer.inStock)
    .sort((a, b) => a.price - b.price);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const locale = await getLocale();
  try {
    const product = await getProduct(id);
    const offers = stockOffers(product);
    const { title, description } = productSeo(locale, product, offers);
    return buildPageMetadata({
      locale,
      title,
      description,
      path: `/produkti/${id}`,
      images: product.imageUrl ? [product.imageUrl] : undefined,
    });
  } catch {
    const dict = getDictionary(locale);
    return buildPageMetadata({
      locale,
      title: dict.seo.productFallbackTitle,
      description: dict.seo.homeDescription,
      path: `/produkti/${id}`,
      index: false,
    });
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const locale = await getLocale();
  const dict = getDictionary(locale);
  let product: ProductDetail;
  try {
    product = await getProduct(id);
  } catch {
    notFound();
  }

  const offers = stockOffers(product);
  const cheapest = offers[0];
  const savings =
    offers.length > 1 ? offers[offers.length - 1].price - cheapest.price : 0;
  const imageUrl = upgradeImageUrl(product.imageUrl, "detail");

  const categoryName =
    categorySeo(locale, product.categorySlug)?.name ?? product.categoryName;

  return (
    <div>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.product.home, path: "/" },
          { name: categoryName, path: `/kategoria/${product.categorySlug}` },
          { name: product.name, path: `/produkti/${id}` },
        ])}
      />
      <JsonLd data={productJsonLd(locale, product, offers, `/produkti/${id}`)} />
      <CategoryNavBar className="md:hidden" />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8">
      <nav aria-label="Breadcrumb" className="font-mono text-sm" style={{ color: "var(--muted-foreground)" }}>
        <LocaleLink href="/" className="hover:underline" style={{ color: "var(--brand-soft)" }}>
          {dict.product.home}
        </LocaleLink>
        {" / "}
        <LocaleLink
          href={`/kategoria/${product.categorySlug}`}
          className="hover:underline"
          style={{ color: "var(--brand-soft)" }}
        >
          {categoryName}
        </LocaleLink>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div
          className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-white"
          style={{ border: "1px solid var(--border)" }}
        >
          {/* Soft stage wash so white product photos still have depth */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,59,113,0.04) 0%, transparent 65%)",
            }}
          />
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="relative z-[1] h-full w-full object-contain p-8 md:p-12 lg:p-14"
            />
          ) : (
            <ImageOff
              className="relative z-[1] h-14 w-14 opacity-30"
              style={{ color: "var(--muted-foreground)" }}
              aria-hidden
            />
          )}
        </div>

        <div className="flex flex-col gap-4">
          {product.brand && (
            <p
              className="font-mono text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: "var(--brand-soft)" }}
            >
              {product.brand}
            </p>
          )}
          <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--heading)" }}>
            {product.name}
          </h1>
          {cheapest ? (
            <p className="text-sm leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
              {dict.product.summary(
                product.name,
                formatPrice(cheapest.price, product.currency),
                cheapest.providerName,
                offers.length,
              )}
            </p>
          ) : null}

          {cheapest ? (
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--muted-foreground)" }}>
                  {offers.length > 1
                    ? dict.product.fromStores(offers.length)
                    : dict.product.oneStore}
                </p>
                <span
                  className="font-mono text-3xl font-black tracking-tight"
                  style={{ color: "var(--price-highlight)" }}
                >
                  {formatPrice(cheapest.price, product.currency)}
                </span>
              </div>
              {savings > 5 ? (
                <span
                  className="mb-1 inline-flex items-baseline gap-1.5 rounded-md px-2.5 py-1 text-sm font-bold"
                  style={{ backgroundColor: "var(--savings-bg)", color: "var(--savings)" }}
                >
                  {dict.product.saveUpTo}
                  <span className="font-mono text-base tabular-nums">
                    {formatPrice(savings, product.currency)}
                  </span>
                </span>
              ) : offers.length > 1 && savings > 0 && savings <= 5 ? (
                <span
                  className="mb-1 inline-flex items-baseline gap-1.5 rounded-md px-2.5 py-1 text-sm font-bold"
                  style={{
                    backgroundColor: "var(--cheapest-bg)",
                    color: "var(--deal-foreground)",
                    border: "1px solid var(--cheapest-border)",
                  }}
                >
                  {dict.product.tinyDiff}
                  <span className="font-mono tabular-nums">
                    {formatPrice(savings, product.currency)}
                  </span>
                </span>
              ) : offers.length > 1 && savings === 0 ? (
                <span
                  className="mb-1 rounded-md px-2.5 py-1 text-sm font-bold"
                  style={{
                    backgroundColor: "var(--cheapest-bg)",
                    color: "var(--deal-foreground)",
                    border: "1px solid var(--cheapest-border)",
                  }}
                >
                  {dict.product.samePrice}
                </span>
              ) : null}
              <span
                className="mb-1.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: "var(--savings)" }}
              >
                {dict.product.inStock}
              </span>
            </div>
          ) : (
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              {dict.product.outOfStock}
            </p>
          )}

          {cheapest && (
            <a
              href={cheapest.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold shadow-sm transition-colors hover:bg-[var(--action-hover)]"
              style={{
                backgroundColor: "var(--action)",
                color: "var(--action-foreground)",
              }}
            >
              {dict.product.goTo(cheapest.providerName)}
              <ExternalLink className="h-4 w-4" />
            </a>
          )}

          <Separator className="my-1" />

          <PriceComparisonStack offers={offers} currency={product.currency} />

          <Separator className="my-1" />

          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider" style={{ color: "var(--foreground)" }}>
              {dict.product.specs}
            </h2>
            {Object.keys(product.specs).length === 0 ? (
              <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                {dict.product.specsSoon}
              </p>
            ) : (
              <dl className="grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-2">
                {Object.entries(product.specs).map(([key, value]) => (
                  <div key={key} className="flex gap-2">
                    <dt style={{ color: "var(--muted-foreground)" }}>{key}:</dt>
                    <dd className="font-medium" style={{ color: "var(--foreground)" }}>
                      {String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
