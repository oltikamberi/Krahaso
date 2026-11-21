import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/panel",
          "/hyrje",
          "/regjistrohu",
          "/krahaso",
          "/api/",
          "/en/panel",
          "/en/hyrje",
          "/en/regjistrohu",
          "/en/krahaso",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap-index.xml`,
    host: SITE_URL,
  };
}
