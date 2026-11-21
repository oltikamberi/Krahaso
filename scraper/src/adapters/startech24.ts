import { http } from "../http.js";
import { sleep } from "../normalize.js";
import { upgradeScrapedImageUrl } from "../image-url.js";
import type { ScrapedProduct, SiteAdapter } from "../types.js";

const API_BASE = "https://api.startech24.com/catalog/api/catalog";
const SITE_ORIGIN = "https://startech24.com";
const PER_PAGE = 50;
const MAX_PAGES = 80;

/**
 * Existing Krahaso categories only. Accessory / toys / lighting leaves
 * are omitted even when they sit under a matching parent.
 */
const CATEGORIES: Array<{
  id: string;
  categorySlug: string;
  includeDescendants?: boolean;
}> = [
  { id: "2c1e6459-780c-455f-b135-d7ed061681b5", categorySlug: "telefona" }, // Telefon i mençur
  { id: "b4733f13-f8f8-4262-bfa7-2fb2bcbc47ab", categorySlug: "telefona", includeDescendants: true }, // iPhone
  { id: "0ba74762-515c-4079-afaf-67923725402a", categorySlug: "laptope" }, // Laptop biznesi
  { id: "91d13515-e94a-4c09-8fe4-76f0870e0d32", categorySlug: "laptope" }, // MacBook Air
  { id: "4e2d1088-4d46-460e-9bbf-8bc2955100bb", categorySlug: "laptope" }, // MacBook Pro
  { id: "8d958c1d-cd96-40b3-82fa-3c989a55a1d7", categorySlug: "laptope" }, // MacBook Neo
  { id: "9744c784-a6bb-44dc-9ea9-7e210832ebe4", categorySlug: "gaming" }, // Laptop Gaming
  { id: "82e511e8-261a-445d-b10c-1ba46a130beb", categorySlug: "gaming" }, // Kompjuter Gaming
  { id: "eb81a36f-e80b-4f5d-88c0-7d658add07df", categorySlug: "gaming" }, // Monitor Gaming
  { id: "5fa94521-26c9-44e1-86d3-0f4b4e896e8d", categorySlug: "gaming" }, // PlayStation
  { id: "b082af60-e64b-4cae-95e5-5cce4f8b1a45", categorySlug: "gaming" }, // Xbox
  { id: "2013ec38-8b43-4075-889b-7bee6cbb1fe7", categorySlug: "gaming" }, // Nintendo
  { id: "0c1e4136-c46b-4645-8100-610dc0246b23", categorySlug: "gaming" }, // Windows Konzola
  { id: "67c24c90-5122-4e41-a2a9-8d283d4efb00", categorySlug: "televizore" }, // TV
  { id: "85aacc99-7c5d-402c-af4a-b91c34ddbe2a", categorySlug: "pajisje-shtepiake", includeDescendants: true }, // Pastrim
  { id: "1f4c59dc-ff1c-4a3c-bdb8-8b180f23eb88", categorySlug: "pajisje-shtepiake", includeDescendants: true }, // Kuzhinë
];

interface StartechPrice {
  currency?: string;
  priceType?: string;
  amount?: string | number;
}

interface StartechBrand {
  name?: string;
}

interface StartechProduct {
  id?: string;
  name?: string;
  slug?: string;
  sku?: string;
  status?: string;
  stockQuantity?: number;
  primaryImage?: string | null;
  brand?: StartechBrand | null;
  prices?: StartechPrice[];
}

interface StartechListResponse {
  data?: StartechProduct[];
  meta?: {
    page?: number;
    per_page?: number;
    total?: number;
    total_pages?: number;
  };
}

function productUrl(slug: string): string {
  return `${SITE_ORIGIN}/produkti/${slug}`;
}

function retailPrice(prices: StartechPrice[] | undefined): number | null {
  if (!prices?.length) return null;
  const eur = prices.filter(
    (price) => (price.currency ?? "EUR").toUpperCase() === "EUR",
  );
  const pool = eur.length > 0 ? eur : prices;
  const retail =
    pool.find((price) => price.priceType === "retail") ??
    pool.find((price) => price.priceType !== "compare_at") ??
    pool[0];
  const amount = Number(retail?.amount);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

function guessBrand(name: string, brandName: string | null): string | null {
  if (brandName) return brandName;
  const parts = name.split(/\s+/).filter(Boolean);
  const skip = new Set([
    "laptop",
    "telefon",
    "televizor",
    "monitor",
    "kompjuter",
  ]);
  if (parts.length >= 2 && skip.has(parts[0].toLowerCase())) return parts[1];
  return parts[0] ?? null;
}

async function fetchPage(
  categoryId: string,
  page: number,
  includeDescendants: boolean,
): Promise<StartechListResponse> {
  const url = new URL(`${API_BASE}/products`);
  url.searchParams.set("category_id", categoryId);
  url.searchParams.set("include_descendants", includeDescendants ? "true" : "false");
  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(PER_PAGE));
  return http
    .get(url, { headers: { accept: "application/json" } })
    .json<StartechListResponse>();
}

function toScraped(
  item: StartechProduct,
  categorySlug: string,
): ScrapedProduct | null {
  const slug = item.slug?.trim();
  const name = item.name?.trim();
  if (!slug || !name) return null;

  const price = retailPrice(item.prices);
  if (price === null || price < 20) return null;

  const qty = Number(item.stockQuantity ?? 0);
  const inStock = (item.status ?? "active") === "active" && qty > 0;

  return {
    categorySlug,
    externalId: item.id ?? slug,
    name,
    brand: guessBrand(name, item.brand?.name?.trim() ?? null),
    imageUrl: upgradeScrapedImageUrl(item.primaryImage ?? null),
    productUrl: productUrl(slug),
    price,
    currency: "EUR",
    inStock,
    specs: {},
  };
}

export const startech24Adapter: SiteAdapter = {
  provider: {
    slug: "startech24",
    name: "Startech24",
    websiteUrl: SITE_ORIGIN,
  },

  async fetchProducts(): Promise<ScrapedProduct[]> {
    const products: ScrapedProduct[] = [];
    const seen = new Set<string>();

    for (const category of CATEGORIES) {
      const includeDescendants = category.includeDescendants === true;
      let page = 1;
      let totalPages = 1;

      while (page <= Math.min(totalPages, MAX_PAGES)) {
        console.log(
          `  [startech24] ${category.categorySlug} ${category.id.slice(0, 8)} page ${page}`,
        );
        let response: StartechListResponse;
        try {
          response = await fetchPage(category.id, page, includeDescendants);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          console.warn(
            `  [startech24] ${category.id} page ${page} failed: ${message}`,
          );
          break;
        }

        totalPages = Number(response.meta?.total_pages ?? page);
        const batch = response.data ?? [];
        if (batch.length === 0) break;

        for (const item of batch) {
          const product = toScraped(item, category.categorySlug);
          if (!product || seen.has(product.productUrl)) continue;
          seen.add(product.productUrl);
          products.push(product);
        }

        if (page >= totalPages) break;
        page++;
        await sleep(300);
      }
    }

    return products;
  },
};
