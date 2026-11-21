"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { localeFromPathname, getDictionary } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function FiltersForm() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const dict = getDictionary(localeFromPathname(pathname)).filters;

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "best");

  function apply(event?: React.FormEvent) {
    event?.preventDefault();
    const params = new URLSearchParams();
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (inStock) params.set("inStock", "true");
    if (sort && sort !== "best") params.set("sort", sort);
    router.push(`${pathname}?${params}`);
  }

  return (
    <form onSubmit={apply} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label>{dict.price}</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            placeholder={dict.from}
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
          />
          <span className="text-muted-foreground">–</span>
          <Input
            type="number"
            min="0"
            placeholder={dict.to}
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="inStock"
          checked={inStock}
          onCheckedChange={(checked) => setInStock(checked === true)}
        />
        <Label htmlFor="inStock">{dict.inStock}</Label>
      </div>

      <div className="flex flex-col gap-2">
        <Label>{dict.sort}</Label>
        <Select
          value={sort}
          onValueChange={(value) => setSort(value ?? "best")}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="best">{dict.best}</SelectItem>
            <SelectItem value="price_asc">{dict.priceAsc}</SelectItem>
            <SelectItem value="price_desc">{dict.priceDesc}</SelectItem>
            <SelectItem value="newest">{dict.name}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit">{dict.apply}</Button>
    </form>
  );
}
