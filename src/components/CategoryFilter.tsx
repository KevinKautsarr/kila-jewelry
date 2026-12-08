"use client";

import { useSearchParams } from "next/navigation";
import { categories, type CategoryValue } from "@/src/lib/categories";
import Chip from "@/src/components/ui/Chip";

export default function CategoryFilter({
  activeCategory,
}: {
  activeCategory?: CategoryValue;
}) {
  const searchParams = useSearchParams();

  const buildHref = (categoryValue?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (categoryValue) {
      params.set("kategori", categoryValue);
    } else {
      params.delete("kategori");
    }
    params.delete("page");
    const query = params.toString();
    return query ? `/katalog?${query}` : "/katalog";
  };

  return (
    <div className="relative min-w-0 flex-1">
      <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pr-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Chip
          variant="filter"
          href={buildHref()}
          active={!activeCategory}
          className="shrink-0 snap-start"
        >
          Semua
        </Chip>
        {categories.map((category) => (
          <Chip
            key={category.value}
            variant="filter"
            href={buildHref(category.value)}
            active={activeCategory === category.value}
            className="shrink-0 snap-start"
          >
            {category.label}
          </Chip>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent"
      />
    </div>
  );
}
