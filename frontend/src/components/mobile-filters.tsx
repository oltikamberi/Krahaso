"use client";

import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { FiltersForm } from "@/components/filters-form";
import { useLocale } from "@/components/locale-link";
import { getDictionary } from "@/lib/i18n";

export function MobileFilters() {
  const title = getDictionary(useLocale()).filters.title;
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="outline" size="sm" className="lg:hidden" />}
      >
        <SlidersHorizontal className="mr-1.5 h-4 w-4" />
        {title}
      </SheetTrigger>
      <SheetContent side="bottom" className="px-4 pb-8">
        <SheetHeader className="px-0">
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <FiltersForm />
      </SheetContent>
    </Sheet>
  );
}
