"use client";

import { Suspense } from "react";
import { Moon, Sun, HeartHandshake, Megaphone } from "lucide-react";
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
          backgroundColor: "var(--trust)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="flex items-center gap-1 px-1.5 py-2 sm:block sm:px-4">
          <p className="min-w-0 flex-1 whitespace-nowrap text-center text-[11px] font-semibold tracking-tight text-white/85 sm:text-xs sm:tracking-wide">
            <Megaphone
              aria-hidden
              className="mr-1 inline-block h-3 w-3 align-[-2px] sm:mr-1.5 sm:h-3.5 sm:w-3.5"
              style={{ color: "var(--deal)" }}
            />
            {dict.header.banner}
          </p>
          <div className="shrink-0 sm:hidden">
            <Suspense fallback={null}>
              <LanguageSwitcher compact />
            </Suspense>
          </div>
        </div>
      </div>

      <header
        className="sticky top-0 z-50"
        style={{
          backgroundColor: "var(--trust)",
          boxShadow: "0 1px 0 rgba(255,255,255,0.06), 0 8px 24px rgba(11,31,58,0.18)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 px-1 py-2.5 sm:gap-4 sm:px-4 sm:py-3 md:gap-6">
            <LocaleLink href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <img
              src={isDark ? "/mailiri-logo-dark-background.svg" : "/mailiri-logo.svg"}
              alt={SITE_NAME}
              className="h-auto max-h-16 w-auto max-w-[min(12rem,calc(100vw-15.5rem))] sm:max-h-20 sm:max-w-[15rem]"
            />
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

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0 sm:gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(SUPPORT_POPUP_EVENT))}
              aria-label={dict.header.supportAria}
              title={dict.header.supportTitle}
              className="group flex h-7 w-auto shrink-0 items-center justify-center gap-0.5 rounded-full pl-0.5 pr-1.5 text-[9px] font-bold tracking-tight text-white transition-transform active:scale-[0.97] sm:h-9 sm:w-8 sm:gap-0 sm:px-0 sm:text-xs md:w-auto md:gap-1.5 md:pl-1.5 md:pr-3"
              style={{
                background:
                  "linear-gradient(180deg, rgba(239,68,68,0.28) 0%, rgba(239,68,68,0.16) 100%)",
                border: "1px solid rgba(252,165,165,0.45)",
                boxShadow: "0 0 0 1px rgba(239,68,68,0.12), 0 3px 8px rgba(239,68,68,0.16)",
              }}
            >
              <span
                className="flex h-4 w-4 items-center justify-center rounded-full sm:h-6 sm:w-6"
                style={{ backgroundColor: "#ef4444" }}
              >
                <HeartHandshake className="krahaso-heart-beat h-2.5 w-2.5 text-white sm:h-3.5 sm:w-3.5" />
              </span>
              <span className="whitespace-nowrap leading-none sm:hidden md:inline">{dict.header.support}</span>
            </button>
            <button
              onClick={toggle}
              aria-label={isDark ? dict.header.lightTheme : dict.header.darkTheme}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9"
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
                <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" style={{ color: "var(--deal)" }} />
              ) : (
                <Moon className="h-3.5 w-3.5 text-white sm:h-4 sm:w-4" />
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
              className="inline-flex h-7 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[9px] font-bold leading-none transition-colors sm:h-auto sm:rounded-lg sm:px-4 sm:py-2 sm:text-sm sm:leading-normal"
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
            <div className="hidden sm:block">
              <Suspense fallback={null}>
                <LanguageSwitcher compact />
              </Suspense>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
