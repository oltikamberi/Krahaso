import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Krahaso çmimet në Kosovë`,
    short_name: SITE_NAME,
    description:
      "Krahaso çmimet dhe gjej çmimin më të lirë për telefona, laptopë dhe pajisje nga dyqanet online në Kosovë.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b1f3a",
    theme_color: "#0b1f3a",
    lang: "sq-XK",
    categories: ["shopping", "lifestyle"],
  };
}
