import { headers } from "next/headers";
import type { Locale } from "@/lib/i18n";

export async function getLocale(): Promise<Locale> {
  const header = (await headers()).get("x-locale");
  return header === "en" ? "en" : "sq";
}
