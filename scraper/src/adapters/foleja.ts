import { extractJsonLdProducts, fetchStatic } from "../http.js";
import { parsePrice } from "../parse-price.js";
import { sleep } from "../normalize.js";
import { upgradeScrapedImageUrl } from "../image-url.js";
import type { ScrapedProduct, SiteAdapter } from "../types.js";
import type * as cheerio from "cheerio";

const ORIGIN = "https://www.foleja.com";
const MAX_PAGES = 80;

/** Existing Krahaso categories only — skip accessory / case / cable leaves. */
const CATEGORY_PAGES: Array<{ url: string; categorySlug: string }> = [
  {
    url: `${ORIGIN}/Teknologji/Celulare-Smartwatch/Celulare/Smartphone/`,
    categorySlug: "telefona",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Laptop/Laptop-per-shtepi/`,
    categorySlug: "laptope",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Laptop/Laptop-per-biznes/`,
    categorySlug: "laptope",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Laptop/2-ne-1/`,
    categorySlug: "laptope",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Laptop/Gaming-Laptop/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Gaming/Kompjuter-Gaming/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Gaming/Monitor/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Gaming/Karrige-Gaming/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Gaming/Kufje-Gaming/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Gaming/Maus/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/Kompjuter-Laptop-Tablet/Gaming/Tastiere/`,
    categorySlug: "gaming",
  },
  {
    url: `${ORIGIN}/Teknologji/TV-Paraqitje-Zerim/TV-dhe-aksesore/Smart-TV-TV/`,
    categorySlug: "televizore",
  },
  {
    url: `${ORIGIN}/Shtepi-Zyre/Pajisje-elektrike-per-Shtepi/Pajisje-kuzhine/`,
    categorySlug: "pajisje-shtepiake",
  },
  {
    url: `${ORIGIN}/Shtepi-Zyre/Pajisje-elektrike-per-Shtepi/Pastrim/`,
    categorySlug: "pajisje-shtepiake",
  },
  {
    url: `${ORIGIN}/Shtepi-Zyre/Ftohje-Ngrohje/`,
    categorySlug: "pajisje-shtepiake",
  },
];

function absoluteUrl(href: string): string {
  if (href.startsWith("http")) return href.split("?")[0];
  return `${ORIGIN}${href.startsWith("/") ? href : `/${href}`}`.split("?")[0];
}

function pageUrl(base: string, page: number): string {
  if (page <= 1) return base;
  const joiner = base.includes("?") ? "&" : "?";
  return `${base}${joiner}p=${page}`;
}

function lastPage($: cheerio.CheerioAPI): number {
  let max = 1;
  $("a[href*='p=']").each((_, element) => {
    const href = $(element).attr("href") ?? "";
    const match = href.match(/[?&]p=(\d+)/);
    if (match) max = Math.max(max, Number(match[1]));
  });
  return Number.isFinite(max) ? max : 1;
}

function parseFolejaPrice($card: cheerio.Cheerio<any>): number | null {
  const whole = $card.find(".whole-original-price").first();
  if (whole.length > 0) {
    const integerText = whole
      .clone()
      .children()
      .remove()
      .end()
      .text()
      .replace(/[^\d]/g, "");
    const decimalText = whole
      .find(".decimal-rounded-price")
      .first()
      .text()
      .replace(/[^\d]/g, "");
    if (integerText) {
      const value = Number(
        decimalText ? `${integerText}.${decimalText}` : integerText,
      );
      if (Number.isFinite(value) && value > 0) return value;
    }
  }

  const $price = $card.find(".product-price").first().clone();
  $price.find(".list-price").remove();
  return parsePrice($price.text());
}

function pickImage($card: cheerio.Cheerio<any>): string | null {
  const img = $card.find("img").first();
  const src = img.attr("src")?.trim();
  if (src) return absoluteUrl(src);

  const srcset = img.attr("srcset") ?? "";
  const candidates = srcset
    .split(",")
    .map((part) => part.trim().split(/\s+/)[0])
    .filter(Boolean);
  return candidates.at(-1) ? absoluteUrl(candidates.at(-1)!) : null;
}

function guessBrand(name: string): string | null {
  const parts = name.split(/\s+/).filter(Boolean);
  const skip = new Set([
    "laptop",
    "telefon",
    "smartphone",
    "televizor",
    "monitor",
    "kompjuter",
  ]);
  if (parts.length >= 2 && skip.has(parts[0].toLowerCase())) return parts[1];
  return parts[0] ?? null;
}

/**
 * Category cards do not show stock. The product page does: the
 * "Disponueshmëria" row says "Nuk ka stok", the gallery has a
 * "NUK KA STOK" overlay, and JSON-LD availability is OutOfStock.
 * Returns null when the page has no stock signal, so a failed or
 * incomplete page is not treated as sold out.
 */
export function folejaPageInStock($: cheerio.CheerioAPI): boolean | null {
  const $detail = $(".product-detail").first();
  const $scope = $detail.length > 0 ? $detail : $("body");
  if ($scope.find(".no-stock-overlay").length > 0) return false;

  const stockText = $scope
    .find(".product-available-stock")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  if (
    stockText.includes("nuk ka stok") ||
    stockText.includes("nuk ka stock") ||
    stockText === "0"
  ) {
    return false;
  }

  for (const product of extractJsonLdProducts($)) {
    const offers = product.offers;
    const offer = Array.isArray(offers) ? offers[0] : offers;
    if (!offer || typeof offer !== "object") continue;
    const availability = String(
      (offer as Record<string, unknown>).availability ?? "",
    );
    if (/OutOfStock|SoldOut|Discontinued/i.test(availability)) return false;
    if (/InStock|LimitedAvailability|PreOrder|PreSale/i.test(availability)) {
      return true;
    }
  }

  if (stockText.length > 0) return true;
  return null;
}

const STOCK_CONCURRENCY = 4;

/** Open each product page and set inStock from the Disponueshmëria row. */
async function applyFolejaStock(products: ScrapedProduct[]): Promise<void> {
  if (products.length === 0) return;
  console.log(
    `  [foleja] checking stock on ${products.length} product pages`,
  );
  let cursor = 0;
  let outOfStock = 0;
  let unknown = 0;

  async function worker(): Promise<void> {
    while (cursor < products.length) {
      const product = products[cursor++];
      try {
        const $ = await fetchStatic(product.productUrl);
        const inStock = folejaPageInStock($);
        if (inStock === null) {
          unknown++;
        } else {
          product.inStock = inStock;
          if (!inStock) outOfStock++;
        }
      } catch (error) {
        unknown++;
        const message = error instanceof Error ? error.message : String(error);
        console.warn(
          `  [foleja] stock check failed for ${product.productUrl}: ${message}`,
        );
      }
      await sleep(150);
    }
  }

  const workers = Math.min(STOCK_CONCURRENCY, products.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  console.log(
    `  [foleja] stock check done — ${outOfStock} out of stock, ${unknown} unread`,
  );
}

function parseCards(
  $: cheerio.CheerioAPI,
  categorySlug: string,
): ScrapedProduct[] {
  const products: ScrapedProduct[] = [];
  for (const card of $(".card.product-box").toArray()) {
    const $card = $(card);
    const $link = $card.find("a.product-name").first();
    const href = $link.attr("href");
    const name =
      $link.attr("title")?.trim() ||
      $link.text().replace(/\s+/g, " ").trim() ||
      $card.find('input[name="product-name"]').attr("value")?.trim();
    if (!href || !name) continue;

    const price = parseFolejaPrice($card);
    if (price === null || price < 20) continue;

    const productUrl = absoluteUrl(href);
    const externalId =
      $card.find('input[name="product-id"]').attr("value")?.trim() || productUrl;

    products.push({
      categorySlug,
      externalId,
      name,
      brand: guessBrand(name),
      imageUrl: upgradeScrapedImageUrl(pickImage($card)),
      productUrl,
      price,
      currency: "EUR",
      inStock: true,
      specs: {},
    });
  }
  return products;
}

export const folejaAdapter: SiteAdapter = {
  provider: {
    slug: "foleja",
    name: "Foleja",
    websiteUrl: ORIGIN,
  },

  async fetchProducts(): Promise<ScrapedProduct[]> {
    const products: ScrapedProduct[] = [];
    const seen = new Set<string>();

    for (const { url, categorySlug } of CATEGORY_PAGES) {
      let page = 1;
      let totalPages = 1;
      let emptyStreak = 0;

      while (page <= Math.min(totalPages, MAX_PAGES)) {
        const urlForPage = pageUrl(url, page);
        console.log(`  [foleja] ${categorySlug} page ${page}`);
        let $: cheerio.CheerioAPI;
        try {
          $ = await fetchStatic(urlForPage);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          if (
            message.includes("403") ||
            message.includes("404") ||
            message.includes("Not Found")
          ) {
            console.warn(`  [foleja] ${urlForPage} blocked/missing — skipping`);
            break;
          }
          throw error;
        }

        if (page === 1) totalPages = Math.max(1, lastPage($));
        const batch = parseCards($, categorySlug);
        if (batch.length === 0) {
          emptyStreak++;
          if (emptyStreak >= 2) break;
        } else {
          emptyStreak = 0;
          for (const product of batch) {
            if (seen.has(product.productUrl)) continue;
            seen.add(product.productUrl);
            products.push(product);
          }
        }

        if (page >= totalPages) break;
        page++;
        await sleep(400);
      }
    }

    await applyFolejaStock(products);
    return products;
  },
};
