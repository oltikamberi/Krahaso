import { NextRequest, NextResponse } from "next/server";

const ALLOWED = ["category", "minPrice", "maxPrice", "inStock", "sort", "page", "size"] as const;

/**
 * Same-origin catalog read so the browser can prefetch category lists
 * without depending on API CORS. Cached for a minute, matching the UI cache.
 */
export async function GET(request: NextRequest) {
  const incoming = request.nextUrl.searchParams;
  const params = new URLSearchParams();
  for (const key of ALLOWED) {
    const value = incoming.get(key);
    if (value) params.set(key, value);
  }
  if (!params.has("sort")) params.set("sort", "best");
  if (!params.has("page")) params.set("page", "0");
  if (!params.has("size")) params.set("size", "24");

  const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  try {
    const response = await fetch(`${api}/api/products?${params}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      return NextResponse.json({ message: "Catalog unavailable" }, { status: 502 });
    }
    const body = await response.text();
    return new NextResponse(body, {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "public, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ message: "Catalog unavailable" }, { status: 502 });
  }
}
