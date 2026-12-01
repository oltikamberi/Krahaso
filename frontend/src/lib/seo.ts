import type { Metadata } from "next";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";
import {
  type Locale,
  getDictionary,
  withLocale,
} from "@/lib/i18n";
import type { ProductDetail, ProductOffer } from "@/lib/types";
import { formatPrice } from "@/lib/api";

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalized, SITE_URL).toString();
}

export function localizedUrl(locale: Locale, path: string): string {
  return absoluteUrl(withLocale(locale, path));
}

export function languageAlternates(path: string): NonNullable<Metadata["alternates"]>["languages"] {
  const sq = localizedUrl("sq", path);
  const en = localizedUrl("en", path);
  return {
    sq,
    "sq-XK": sq,
    "sq-AL": sq,
    en,
    "x-default": sq,
  };
}

export function buildPageMetadata({
  locale,
  title,
  description,
  path,
  index = true,
  images,
  ogType = "website",
}: {
  locale: Locale;
  title: string;
  description: string;
  path: string;
  index?: boolean;
  images?: string[];
  ogType?: "website" | "article";
}): Metadata {
  const canonical = localizedUrl(locale, path);
  const ogImages =
    images && images.length > 0
      ? images.map((url) => ({ url, alt: title }))
      : [{ url: "/opengraph-image", width: 1200, height: 630, alt: title }];

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: languageAlternates(path),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: getDictionary(locale).ogLocale,
      alternateLocale: locale === "en" ? ["sq_XK", "sq_AL"] : ["en_US", "sq_AL"],
      type: ogType,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages.map((image) => image.url),
    },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: true },
  };
}

export function productSeo(
  locale: Locale,
  product: ProductDetail,
  offers: ProductOffer[],
): { title: string; description: string } {
  const cheapest = offers[0];
  const price = cheapest
    ? formatPrice(cheapest.price, product.currency)
    : "";
  const storeCount = offers.length;
  const stores = [...new Set(offers.map((offer) => offer.providerName))].slice(0, 4).join(", ");

  if (locale === "en") {
    const title = cheapest
      ? `${product.name} — from ${price} at ${storeCount} store${storeCount === 1 ? "" : "s"} | ${SITE_NAME}`
      : `${product.name} | ${SITE_NAME}`;
    const description = cheapest
      ? `Find the cheapest price for ${product.name} in Kosovo. Compare prices${stores ? ` at ${stores}` : ""}. Lowest price ${price}.`
      : `Compare prices for ${product.name} across online stores in Kosovo on ${SITE_NAME}.`;
    return { title, description };
  }

  const title = cheapest
    ? `${product.name} — nga ${price} te ${storeCount} dyqane | ${SITE_NAME}`
    : `${product.name} | ${SITE_NAME}`;
  const description = cheapest
    ? `Shiko çmimin më të lirë për ${product.name} në Kosovë. Krahaso çmimet${stores ? ` te ${stores}` : ""}. Më i ulëti ${price}.`
    : `Krahaso çmimet e ${product.name} nga dyqanet online në Kosovë në ${SITE_NAME}.`;
  return { title, description };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: ["MaiLiri", "Mailiri", "Mai Liri", "Krahaso çmimet", "Krahaso Cmimin"],
    url: SITE_URL,
    logo: absoluteUrl("/opengraph-image"),
    email: CONTACT_EMAIL,
    description:
      "Krahaso çmimet dhe gjej çmimin më të lirë nga dyqanet online në Kosovë. Compare prices and find the cheapest offer from online stores in Kosovo.",
    areaServed: [
      { "@type": "Country", name: "Kosovo" },
      { "@type": "Country", name: "Albania" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: CONTACT_EMAIL,
      contactType: "customer support",
      availableLanguage: ["sq", "en"],
    },
  };
}

export function websiteJsonLd(locale: Locale) {
  const searchUrl = localizedUrl(locale, "/kerko");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: locale === "en" ? "MaiLiri" : ["MaiLiri", "Krahaso çmimet"],
    description:
      locale === "en"
        ? "Compare prices and find the cheapest price from online stores in Kosovo."
        : "Krahaso çmimet dhe gjej çmimin më të lirë nga dyqanet online në Kosovë.",
    url: localizedUrl(locale, "/"),
    inLanguage: locale === "en" ? "en" : "sq-XK",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${searchUrl}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(
  locale: Locale,
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: localizedUrl(locale, item.path),
    })),
  };
}

export function productJsonLd(
  locale: Locale,
  product: ProductDetail,
  offers: ProductOffer[],
  path: string,
) {
  const inStockOffers = offers.filter((offer) => offer.inStock);
  const prices = inStockOffers.map((offer) => offer.price);
  const low = prices.length ? Math.min(...prices) : product.price;
  const high = prices.length ? Math.max(...prices) : product.price;
  const { description } = productSeo(locale, product, offers);
  const specProperties = Object.entries(product.specs)
    .filter(([, value]) => value !== null && value !== "")
    .slice(0, 12)
    .map(([name, value]) => ({
      "@type": "PropertyValue",
      name,
      value: String(value),
    }));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": localizedUrl(locale, path),
    name: product.name,
    description,
    image: product.imageUrl ? [product.imageUrl] : undefined,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    category: product.categoryName,
    url: localizedUrl(locale, path),
    inLanguage: locale === "en" ? "en" : "sq-XK",
    additionalProperty: specProperties.length ? specProperties : undefined,
    offers: {
      "@type": "AggregateOffer",
      url: localizedUrl(locale, path),
      priceCurrency: product.currency || "EUR",
      lowPrice: low,
      highPrice: high,
      offerCount: Math.max(inStockOffers.length, 1),
      availability:
        inStockOffers.length > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      offers: inStockOffers.map((offer) => ({
        "@type": "Offer",
        price: offer.price,
        priceCurrency: offer.currency || "EUR",
        availability: offer.inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        url: offer.productUrl,
        seller: {
          "@type": "Organization",
          name: offer.providerName,
        },
      })),
    },
  };
}

export function itemListJsonLd(
  locale: Locale,
  names: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: names.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: localizedUrl(locale, item.path),
    })),
  };
}

export function collectionPageJsonLd(
  locale: Locale,
  {
    name,
    description,
    path,
    items,
  }: {
    name: string;
    description: string;
    path: string;
    items: Array<{ name: string; path: string }>;
  },
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: localizedUrl(locale, path),
    inLanguage: locale === "en" ? "en" : "sq-XK",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: localizedUrl(locale, item.path),
      })),
    },
  };
}

export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
