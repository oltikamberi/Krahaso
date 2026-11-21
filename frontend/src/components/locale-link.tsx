"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { localeFromPathname, withLocale } from "@/lib/i18n";

type Props = ComponentProps<typeof Link>;

export function LocaleLink({ href, ...props }: Props) {
  const pathname = usePathname() ?? "/";
  const locale = localeFromPathname(pathname);
  const nextHref =
    typeof href === "string" ? withLocale(locale, href) : href;
  return <Link href={nextHref} {...props} />;
}

export function useLocale() {
  const pathname = usePathname() ?? "/";
  return localeFromPathname(pathname);
}
