"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeFromPathname, stripLocalePrefix, withLocale } from "@/lib/i18n";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPathname(pathname);
  const path = stripLocalePrefix(pathname);
  const sqHref = withLocale("sq", path);
  const enHref = withLocale("en", path);

  return (
    <nav
      aria-label={locale === "en" ? "Language" : "Gjuha"}
      className={compact ? "flex items-center gap-1" : "flex items-center gap-1.5"}
    >
      <Link
        href={sqHref}
        hrefLang="sq-XK"
        lang="sq"
        aria-current={locale === "sq" ? "true" : undefined}
        className="rounded px-1 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors sm:px-1.5 sm:text-[11px]"
        style={{
          color: locale === "sq" ? "#fff" : "rgba(255,255,255,0.55)",
          backgroundColor: locale === "sq" ? "rgba(255,255,255,0.16)" : "transparent",
        }}
      >
        SQ
      </Link>
      <span aria-hidden className="text-[10px] text-white/35">
        /
      </span>
      <Link
        href={enHref}
        hrefLang="en"
        lang="en"
        aria-current={locale === "en" ? "true" : undefined}
        className="rounded px-1 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors sm:px-1.5 sm:text-[11px]"
        style={{
          color: locale === "en" ? "#fff" : "rgba(255,255,255,0.55)",
          backgroundColor: locale === "en" ? "rgba(255,255,255,0.16)" : "transparent",
        }}
      >
        EN
      </Link>
    </nav>
  );
}
