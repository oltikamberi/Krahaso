"use client";

import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CategoryCatalog } from "@/components/category-catalog";
import { HomeCatalog } from "@/components/home-catalog";
import { stripLocalePrefix } from "@/lib/i18n";

function CatalogLoadingScreen() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const path = stripLocalePrefix(pathname);

  if (path === "/") {
    return <HomeCatalog products={null} />;
  }

  if (path.startsWith("/kategoria/")) {
    const slug = decodeURIComponent(path.slice("/kategoria/".length));
    const sort = searchParams.get("sort") ?? "best";
    const filtered = Boolean(
      searchParams.get("minPrice") ||
        searchParams.get("maxPrice") ||
        searchParams.get("inStock") ||
        (sort && sort !== "best") ||
        (searchParams.get("page") && searchParams.get("page") !== "0" && searchParams.get("page") !== "1"),
    );
    return <CategoryCatalog slug={slug} sort={sort} products={null} filtered={filtered} />;
  }

  return null;
}

export function CatalogLoading() {
  return (
    <Suspense fallback={null}>
      <CatalogLoadingScreen />
    </Suspense>
  );
}
