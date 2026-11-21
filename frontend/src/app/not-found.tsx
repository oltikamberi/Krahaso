import type { Metadata } from "next";
import { LocaleLink } from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: dict.seo.notFoundTitle,
    description: dict.seo.notFoundDescription,
    path: "/",
    index: false,
  });
}

export default async function NotFound() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="font-mono text-sm" style={{ color: "var(--muted-foreground)" }}>
        404
      </p>
      <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--heading)" }}>
        {dict.seo.notFoundTitle}
      </h1>
      <p style={{ color: "var(--muted-foreground)" }}>{dict.seo.notFoundDescription}</p>
      <LocaleLink
        href="/"
        className="rounded-lg px-4 py-2 text-sm font-bold"
        style={{ backgroundColor: "var(--action)", color: "var(--action-foreground)" }}
      >
        {dict.product.home}
      </LocaleLink>
    </div>
  );
}
