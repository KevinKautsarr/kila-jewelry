"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/src/generated/prisma/client";
import ProductCard from "@/src/components/ProductCard";

const STORAGE_KEY = "kila-recently-viewed";

export default function RecentlyViewedSection({
  products,
  excludeId,
}: {
  products: Product[];
  excludeId?: string;
}) {
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          setRecentIds(parsed.filter((id) => typeof id === "string"));
        }
      } catch {
        // ignore malformed storage
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const productById = new Map(products.map((product) => [product.id, product]));
  const items = recentIds
    .filter((id) => id !== excludeId)
    .map((id) => productById.get(id))
    .filter((product): product is Product => Boolean(product))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="mt-24 border-t border-white/10 pt-16">
      <p className="text-xs uppercase tracking-widest text-muted">
        Riwayat Penelusuran
      </p>
      <h2 className="mt-2 font-serif text-2xl text-foreground sm:text-3xl">
        Terakhir Dilihat
      </h2>
      <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
