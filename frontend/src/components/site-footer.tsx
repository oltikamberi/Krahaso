"use client";

import { useTheme } from "@/components/theme-provider";
import { LocaleLink, useLocale } from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  const { theme } = useTheme();
  const dict = getDictionary(useLocale());

  return (
    <footer
      className="mt-20"
      style={{ backgroundColor: theme === "dark" ? "#000000" : "var(--trust)" }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 pb-8 pt-12 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <LocaleLink href="/" className="mb-3 inline-flex">
            <img
              src={theme === "dark" ? "/mailiri-logo-dark-background.svg" : "/mailiri-logo.svg"}
              alt={SITE_NAME}
              className="h-10 w-auto"
            />
          </LocaleLink>
          <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
            {dict.footer.blurb}
          </p>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
            {dict.footer.coverage}
          </p>
        </div>
        {dict.footer.columns.map((col) => (
          <div key={col.title}>
            <h4 className="mb-3 font-mono text-xs font-bold uppercase tracking-wider text-white">
              {col.title}
            </h4>
            <ul className="space-y-2">
              {col.links.map((link) => (
                <li key={link.href}>
                  <LocaleLink
                    href={link.href}
                    className="text-xs transition-colors hover:text-white"
                    style={{ color: "rgba(255,255,255,0.55)" }}
                  >
                    {link.label}
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div
        className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
      >
        <span className="font-mono text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
          {dict.footer.copyright}
        </span>
        <span className="font-mono text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
          🇽🇰 {dict.footer.madeIn}
        </span>
      </div>
    </footer>
  );
}
