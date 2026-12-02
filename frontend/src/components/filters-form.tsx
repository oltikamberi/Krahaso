"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { localeFromPathname, getDictionary } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORTS = ["best", "price_asc", "price_desc", "newest"] as const;
type SortValue = (typeof SORTS)[number];

function isSort(value: string): value is SortValue {
  return (SORTS as readonly string[]).includes(value);
}

export function FiltersForm() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const dict = getDictionary(localeFromPathname(pathname)).filters;
  const rawSort = searchParams.get("sort") ?? "best";
  const sort: SortValue = isSort(rawSort) ? rawSort : "best";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  useEffect(() => {
    setMinPrice(searchParams.get("minPrice") ?? "");
    setMaxPrice(searchParams.get("maxPrice") ?? "");
  }, [searchParams]);

  const sortLabel: Record<SortValue, string> = {
    best: dict.best,
    price_asc: dict.priceAsc,
    price_desc: dict.priceDesc,
    newest: dict.name,
  };

  function push(nextSort: string, min = minPrice, max = maxPrice) {
    const params = new URLSearchParams();
    if (min) params.set("minPrice", min);
    if (max) params.set("maxPrice", max);
    if (nextSort && nextSort !== "best") params.set("sort", nextSort);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        push(sort);
      }}
      className="flex flex-col gap-6"
    >
      <label className="flex flex-col gap-1.5">
        <span
          className="text-[11px] font-semibold tracking-wide uppercase"
          style={{ color: "var(--muted-foreground)" }}
        >
          {dict.sort}
        </span>
        <Select
          items={sortLabel}
          value={sort}
          onValueChange={(value) => {
            if (value && value !== sort) push(value);
          }}
        >
          <SelectTrigger className="w-full" aria-label={dict.sort}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="z-[60]">
            {SORTS.map((value) => (
              <SelectItem key={value} value={value}>
                {sortLabel[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>

      <div className="flex flex-col gap-2">
        <span
          className="text-[11px] font-semibold tracking-wide uppercase"
          style={{ color: "var(--muted-foreground)" }}
        >
          {dict.price}
        </span>
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
              {dict.from}
            </span>
            <span className="relative">
              <span
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs"
                style={{ color: "var(--muted-foreground)" }}
              >
                €
              </span>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                placeholder="0"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                className="pl-6"
                aria-label={dict.from}
              />
            </span>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
              {dict.to}
            </span>
            <span className="relative">
              <span
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs"
                style={{ color: "var(--muted-foreground)" }}
              >
                €
              </span>
              <Input
                type="number"
                inputMode="decimal"
                min="0"
                placeholder="2000"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className="pl-6"
                aria-label={dict.to}
              />
            </span>
          </label>
        </div>
        <Button type="submit" className="mt-1 w-full">
          {dict.apply}
        </Button>
      </div>
    </form>
  );
}
