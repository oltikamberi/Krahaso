import type { MetadataRoute } from "next";
import { getCategories, getProductsFresh } from "@/lib/api";
import { languageAlternates, localizedUrl } from "@/lib/seo";

const STATIC_PATHS = [
  "/",
  "/si-funksionon",
  "/faq",
  "/kontakt",
  "/raporto",
  "/privatesia",
  "/kushtet",
  "/cookies",
] as const;

function entry(
  path: string,
  extras: Pick<MetadataRoute.Sitemap[number], "changeFrequency" | "priority" | "lastModified">,
): MetadataRoute.Sitemap {
  return [
    {
      url: localizedUrl("sq", path),
      alternates: { languages: languageAlternates(path) as Record<string, string> },
      ...extras,
    },
    {
      url: localizedUrl("en", path),
      alternates: { languages: languageAlternates(path) as Record<string, string> },
      ...extras,
    },
  ];
}

export async function generateSitemaps() {
  try {
    const first = await getProductsFresh({ size: "100", page: "0", sort: "best" });
    const pages = Math.min(
      Math.max(first.totalPages || Math.ceil((first.totalItems || 1) / 100), 1),
      80,
    );
    return Array.from({ length: pages }, (_, id) => ({ id: String(id) }));
  } catch (error) {
    console.error("[sitemap] generateSitemaps failed", error);
    return [{ id: "0" }];
  }
}

export default async function sitemap({
  id,
}: {
  id: Promise<string> | string | number;
}): Promise<MetadataRoute.Sitemap> {
  const page = Number(await id);
  const now = new Date();

  if (page === 0) {
    const urls: MetadataRoute.Sitemap = [];
    for (const path of STATIC_PATHS) {
      urls.push(
        ...entry(path, {
          lastModified: now,
          changeFrequency: path === "/" ? "daily" : "weekly",
          priority: path === "/" ? 1 : 0.6,
        }),
      );
    }

    try {
      const categories = await getCategories();
      for (const category of categories) {
        urls.push(
          ...entry(`/kategoria/${category.slug}`, {
            lastModified: now,
            changeFrequency: "daily",
            priority: 0.85,
          }),
        );
      }
    } catch {
      /* API offline */
    }

    try {
      const products = await getProductsFresh({ size: "100", page: "0", sort: "best" });
      for (const product of products.items) {
        const offerId =
          product.offers.find((offer) => offer.inStock)?.id ??
          product.offers[0]?.id;
        if (!offerId) continue;
        urls.push(
          ...entry(`/produkti/${offerId}`, {
            lastModified: now,
            changeFrequency: "daily",
            priority: 0.7,
          }),
        );
      }
    } catch {
      /* API offline */
    }

    return urls;
  }

  try {
    const products = await getProductsFresh({
      size: "100",
      page: String(page),
      sort: "best",
    });
    const urls: MetadataRoute.Sitemap = [];
    for (const product of products.items) {
      const offerId =
        product.offers.find((offer) => offer.inStock)?.id ??
        product.offers[0]?.id;
      if (!offerId) continue;
      urls.push(
        ...entry(`/produkti/${offerId}`, {
          lastModified: now,
          changeFrequency: "daily",
          priority: 0.7,
        }),
      );
    }
    return urls;
  } catch {
    return [];
  }
}
