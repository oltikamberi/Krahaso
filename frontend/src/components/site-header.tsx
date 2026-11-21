"use client";

import { Suspense } from "react";
import { TrendingUp, Moon, Sun, Zap, Shield, Truck, HeartHandshake } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { SUPPORT_POPUP_EVENT } from "@/components/support-popup";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LocaleLink, useLocale } from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

export function SiteHeader() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const dict = getDictionary(useLocale());

  return (
    <>
      <div
        style={{
          backgroundColor: isDark ? "#000000" : "var(--trust)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-1.5 sm:px-4">
          <div
            className="flex min-w-0 items-center gap-5 font-mono text-[10px] sm:text-[11px]"
            style={{ color: "rgba(255,255,255,0.72)" }}
          >
            <span className="flex min-w-0 items-center gap-1.5 truncate">
              <Zap className="h-3 w-3 shrink-0" style={{ color: "var(--deal)" }} />
              {dict.header.pricesUpdated}
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Shield className="h-3 w-3" style={{ color: "var(--deal)" }} />
              {dict.header.verifiedStores}
            </span>
            <span className="hidden items-center gap-1.5 md:flex">
              <Truck className="h-3 w-3" style={{ color: "var(--deal)" }} />
              {dict.header.delivery}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3 font-mono text-[10px] text-white/60 sm:text-[11px]">
            <Suspense fallback={null}>
              <LanguageSwitcher compact />
            </Suspense>
            <span>🇽🇰 €EUR</span>
          </div>
        </div>
      </div>

      <header
        className="sticky top-0 z-50"
        style={{
          backgroundColor: isDark ? "#0a0a0a" : "var(--trust)",
          boxShadow: "0 1px 0 rgba(255,255,255,0.06), 0 8px 24px rgba(11,31,58,0.18)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3 md:gap-6">
          <LocaleLink href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: "var(--action)" }}
            >
              <TrendingUp className="h-4 w-4" strokeWidth={2.5} style={{ color: "#4ade80" }} />
            </div>
            <div className="relative whitespace-nowrap pb-1">
              <span className="text-[15px] font-extrabold tracking-tight text-white sm:text-base">
                {SITE_NAME}
              </span>
              <span
                aria-hidden
                className="absolute bottom-0 left-0 h-[3px] w-full rounded-full"
                style={{ backgroundColor: "#059669" }}
              />
            </div>
            <span
              className="hidden self-start rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] sm:inline"
              style={{
                backgroundColor: "rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.85)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              Beta
            </span>
          </LocaleLink>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(SUPPORT_POPUP_EVENT))}
              aria-label={dict.header.supportAria}
              title={dict.header.supportTitle}
              className="group flex h-8 items-center gap-1 rounded-full pl-1 pr-2 text-[11px] font-bold tracking-tight text-white transition-transform active:scale-[0.97] sm:h-9 sm:gap-1.5 sm:pl-1.5 sm:pr-3 sm:text-xs"
              style={{
                background:
                  "linear-gradient(180deg, rgba(239,68,68,0.28) 0%, rgba(239,68,68,0.16) 100%)",
                border: "1px solid rgba(252,165,165,0.45)",
                boxShadow: "0 0 0 1px rgba(239,68,68,0.12), 0 6px 16px rgba(239,68,68,0.18)",
              }}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full sm:h-6 sm:w-6"
                style={{ backgroundColor: "#ef4444" }}
              >
                <HeartHandshake className="krahaso-heart-beat h-3 w-3 text-white sm:h-3.5 sm:w-3.5" />
              </span>
              <span className="leading-none">
                {dict.header.support}
                <span className="hidden sm:inline"> {SITE_NAME}</span>
              </span>
            </button>
            <button
              onClick={toggle}
              aria-label={isDark ? dict.header.lightTheme : dict.header.darkTheme}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9"
              style={{
                backgroundColor: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.14)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.08)";
              }}
            >
              {isDark ? (
                <Sun className="h-4 w-4" style={{ color: "var(--deal)" }} />
              ) : (
                <Moon className="h-4 w-4 text-white" />
              )}
            </button>
            <LocaleLink
              href="/hyrje"
              className="hidden text-sm font-medium text-white/75 transition-colors hover:text-white sm:block"
            >
              {dict.header.login}
            </LocaleLink>
            <LocaleLink
              href="/regjistrohu"
              className="rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-4 sm:py-2 sm:text-sm"
              style={{
                backgroundColor: "var(--action)",
                color: "var(--action-foreground)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "var(--action-hover)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "var(--action)";
              }}
            >
              {dict.header.register}
            </LocaleLink>
          </div>
        </div>
      </header>
    </>
  );
}
