import { SITE_URL } from "@/lib/site";
import { generateSitemaps } from "../sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const parts = await generateSitemaps();
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...parts.map(
      ({ id }) =>
        `  <sitemap><loc>${SITE_URL}/sitemap/${id}.xml</loc></sitemap>`,
    ),
    "</sitemapindex>",
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
