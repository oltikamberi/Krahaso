"use client";

import { useLayoutEffect, useState } from "react";
import { productsPerPage } from "@/lib/product-grid";
import type { PageResponse, GroupedProduct, ProductFilters } from "@/lib/types";

const TTL_MS = 60_000;

export const CATALOG_PAGE_SIZE = String(productsPerPage("category"));

type Entry = { at: number; data: PageResponse<GroupedProduct> };

const memory = new Map<string, Entry>();
const inflight = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function homeCatalogKey(): string {
  return "home|best";
}

export function categoryCatalogKey(slug: string, sort = "best"): string {
  return `category|${slug}|${sort}`;
}

export function readCatalog(key: string): PageResponse<GroupedProduct> | null {
  const hit = memory.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) {
    memory.delete(key);
    return null;
  }
  return hit.data;
}

export function writeCatalog(key: string, data: PageResponse<GroupedProduct>): void {
  memory.set(key, { at: Date.now(), data });
  notify();
}

function queryString(filters: ProductFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return params.toString();
}

function loadCatalog(key: string, filters: ProductFilters): Promise<void> {
  if (readCatalog(key)) return Promise.resolve();
  const pending = inflight.get(key);
  if (pending) return pending;
  const task = (async () => {
    const response = await fetch(`/api/catalog?${queryString(filters)}`);
    if (!response.ok) return;
    const data = (await response.json()) as PageResponse<GroupedProduct>;
    if (!Array.isArray(data.items)) return;
    writeCatalog(key, data);
  })().finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, task);
  return task;
}

/** Warm every category list in the background so a tab click can render from memory. */
export function prefetchCatalogs(slugs: string[]): void {
  const size = CATALOG_PAGE_SIZE;
  const jobs = [
    loadCatalog(homeCatalogKey(), { sort: "best", size, page: "0" }),
    ...slugs.map((slug) =>
      loadCatalog(categoryCatalogKey(slug), {
        category: slug,
        sort: "best",
        size,
        page: "0",
      }),
    ),
  ];
  void Promise.all(jobs);
}

/**
 * Server HTML and the browser cache are not the same store. Read the cache
 * after hydration, before paint, so a click can show products without a mismatch.
 */
export function useCatalogSnapshot(
  key: string,
  products: PageResponse<GroupedProduct> | null,
): PageResponse<GroupedProduct> | null {
  const [cached, setCached] = useState<PageResponse<GroupedProduct> | null>(null);
  useLayoutEffect(() => {
    if (!products) {
      setCached(readCatalog(key));
    } else {
      const existing = readCatalog(key);
      if (products.items.length > 0 || !existing) {
        writeCatalog(key, products);
      }
    }
    const update = () => setCached(readCatalog(key));
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, [key, products]);
  return products ?? cached;
}
