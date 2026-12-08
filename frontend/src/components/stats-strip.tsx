"use client";

import { Eye, PiggyBank, Scale, Trophy, type LucideIcon } from "lucide-react";
import { useLocale } from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n";

/** The four-step promise, in the order the user reads the page. */
const STEP_ICONS: LucideIcon[] = [Eye, Scale, PiggyBank, Trophy];

export function StatsStrip() {
  const dict = getDictionary(useLocale());
  const steps = dict.stats.steps.map((label, index) => ({
    icon: STEP_ICONS[index],
    label,
  }));
  const [badgeBrand, ...badgeWords] = dict.stats.badge.split(" ");
  const badgeRest = badgeWords.join(" ");

  return (
    <section
      aria-label={dict.stats.aria}
      className="border-b"
      style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:py-6">
        <h2
          className="min-w-0 flex-1 text-center sm:text-left"
          style={{ containerType: "inline-size" }}
        >
          <span
            className="inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-[13px] font-semibold sm:text-sm"
            style={{
              backgroundColor: "var(--savings-bg)",
              color: "var(--savings)",
              border: "1px solid rgba(4,120,87,0.3)",
              boxShadow: "0 0 0 3px rgba(4,120,87,0.06), 0 4px 14px rgba(4,120,87,0.12)",
            }}
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full"
              style={{ backgroundColor: "var(--savings)", color: "var(--card)" }}
            >
              <Trophy className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
            <span>
              <span className="font-extrabold">{badgeBrand}</span> {badgeRest}
            </span>
          </span>
          <span
            className="mt-3 block whitespace-nowrap font-bold leading-tight tracking-[-0.01em]"
            style={{ color: "var(--heading)", fontSize: "clamp(0.6rem, 2.9cqw, 1.6rem)" }}
          >
            {dict.stats.headingBefore}{" "}
            <span
              className="font-extrabold"
              style={{
                background: "linear-gradient(90deg, var(--warm), #f59e0b)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {dict.stats.headingHighlight}
            </span>{" "}
            {dict.stats.headingAfter}
          </span>
        </h2>

        <ol className="grid grid-cols-4 gap-1 sm:flex sm:shrink-0 sm:gap-2">
          {steps.map(({ icon: Icon, label }, index) => (
            <li
              key={label}
              className="flex items-center gap-2 sm:gap-2.5"
            >
              <div className="flex flex-1 flex-col items-center gap-1.5 sm:flex-row sm:gap-2">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full sm:h-8 sm:w-8"
                  style={{
                    backgroundColor: "var(--savings-bg)",
                    border: "1px solid rgba(4,120,87,0.22)",
                    color: "var(--savings)",
                  }}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <span
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] sm:text-xs"
                  style={{ color: "var(--heading)" }}
                >
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className="hidden text-xs sm:inline"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  ·
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
