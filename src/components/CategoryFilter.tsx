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
    const query = params.toString();
    return query ? `/katalog?${query}` : "/katalog";
  };

  return (
    <div className="mt-10 flex flex-wrap gap-3">
      <Chip variant="filter" href={buildHref()} active={!activeCategory}>
        Semua
      </Chip>
      {categories.map((category) => (
        <Chip
          key={category.value}
          variant="filter"
          href={buildHref(category.value)}
          active={activeCategory === category.value}
        >
          {category.label}
        </Chip>
      ))}
    </div>
  );
}
