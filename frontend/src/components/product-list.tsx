"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useLocale } from "@/components/locale-link";
import { Skeleton } from "@/components/ui/skeleton";
import { getProducts } from "@/lib/api";
import { getDictionary } from "@/lib/i18n";
import {
  productsPerPage,
  type ProductGridVariant,
} from "@/lib/product-grid";
import type { GroupedProduct, PageResponse, ProductFilters } from "@/lib/types";

const GRID_CLASS: Record<ProductGridVariant, string> = {
  home: "grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4",
  category: "grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4",
};

function ProductCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-xl bg-card"
      style={{ border: "1px solid var(--border)" }}
      aria-hidden
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-col gap-2 p-2.5 sm:p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-auto h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function ProductList({
  initial,
  filters = {},
  variant = "home",
}: {
  initial: PageResponse<GroupedProduct>;
  filters?: Omit<ProductFilters, "page" | "size">;
  variant?: ProductGridVariant;
}) {
  const loadMoreLabel = getDictionary(useLocale()).home.loadMore;
  const pageSize = productsPerPage(variant);
  const [items, setItems] = useState(initial.items);
  const [page, setPage] = useState(initial.page);
  const [totalPages, setTotalPages] = useState(initial.totalPages);
  const [infinite, setInfinite] = useState(false);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const pageRef = useRef(page);
  const hasMoreRef = useRef(false);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const hasMore = page + 1 < totalPages;
  pageRef.current = page;
  hasMoreRef.current = hasMore;

  const loadMore = useCallback(async () => {
    if (!hasMoreRef.current || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const next = await getProducts({
        ...filtersRef.current,
        page: String(pageRef.current + 1),
        size: String(pageSize),
      });
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.matchKey));
        return [...prev, ...next.items.filter((p) => !seen.has(p.matchKey))];
      });
      setPage(next.page);
      setTotalPages(next.totalPages);
    } catch {
      // Keep the list already on screen if the next page fails.
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    if (!infinite || !hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore();
      },
      { rootMargin: "480px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [infinite, hasMore, items.length, loadMore]);

  return (
    <div>
      <div className={GRID_CLASS[variant]}>
        {items.map((product) => (
          <ProductCard key={product.matchKey} product={product} />
        ))}
        {loading &&
          Array.from({ length: 4 }, (_, index) => (
            <ProductCardSkeleton key={`loading-${index}`} />
          ))}
      </div>

      {hasMore && !infinite && (
        <div className="mt-8 flex justify-center sm:mt-10">
          <button
            type="button"
            onClick={() => {
              setInfinite(true);
              void loadMore();
            }}
            className="min-h-11 rounded-lg px-6 py-2.5 text-sm font-bold transition-colors sm:min-h-0"
            style={{
              backgroundColor: "var(--warm-tint)",
              color: "var(--warm)",
              border: "1px solid rgba(234,88,12,0.25)",
            }}
          >
            {loadMoreLabel}
          </button>
        </div>
      )}

      {infinite && hasMore && <div ref={sentinelRef} className="h-px" aria-hidden />}
    </div>
  );
}
