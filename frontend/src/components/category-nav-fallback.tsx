"use client";

import { CategoryNav } from "@/components/category-nav";
import type { Category } from "@/lib/types";

const FALLBACK_CATEGORIES: Category[] = [
  { id: 1, slug: "telefona", name: "Telefona", icon: "smartphone" },
  { id: 2, slug: "laptope", name: "Laptopë", icon: "laptop" },
  { id: 5, slug: "gaming", name: "Gaming", icon: "gamepad" },
  { id: 3, slug: "televizore", name: "Televizorë", icon: "tv" },
  { id: 4, slug: "pajisje-shtepiake", name: "Pajisje Shtëpiake", icon: "washing-machine" },
];

/** Mobile category chips. Desktop chips stay in the root layout and do not remount. */
export function CategoryNavBar() {
  return (
    <div className="md:hidden">
      <CategoryNav categories={FALLBACK_CATEGORIES} />
    </div>
  );
}
