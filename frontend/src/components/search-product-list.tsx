"use client";

import { useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useLocale } from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n";
import { productsPerPage } from "@/lib/product-grid";
import type { GroupedProduct } from "@/lib/types";

export function SearchProductList({ products }: { products: GroupedProduct[] }) {
  const loadMoreLabel = getDictionary(useLocale()).home.loadMore;
  const pageSize = productsPerPage("home");
  const [visible, setVisible] = useState(pageSize);
  const [infinite, setInfinite] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const shown = products.slice(0, visible);
  const hasMore = visible < products.length;

  useEffect(() => {
    if (!infinite || !hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setVisible((count) => Math.min(count + pageSize, products.length));
      },
      { rootMargin: "480px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [infinite, hasMore, visible, pageSize, products.length]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((product) => (
          <ProductCard key={product.matchKey} product={product} />
        ))}
      </div>

      {hasMore && !infinite && (
        <div className="mt-8 flex justify-center sm:mt-10">
          <button
            type="button"
            onClick={() => {
              setInfinite(true);
              setVisible((count) => Math.min(count + pageSize, products.length));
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
