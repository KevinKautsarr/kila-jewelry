"use client";

import { useState } from "react";
import { useCart } from "@/src/context/CartContext";
import type { Product } from "@/src/generated/prisma/client";
import WishlistButton from "@/src/components/WishlistButton";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart, openDrawer } = useCart();
  const variants = product.variants ?? [];
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    variants[0]
  );
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleClick = () => {
    if (outOfStock) return;
    addToCart(product, selectedVariant);
    openDrawer();
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="mt-8">
      {variants.length > 0 && (
        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-muted">
            Pilih Ukuran / Varian
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {variants.map((variant) => {
              const active = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={active}
                  className={`border px-4 py-2 text-xs tracking-wide transition-colors ${
                    active
                      ? "border-accent bg-accent font-medium text-background"
                      : "border-white/20 text-muted hover:border-accent/60 hover:text-foreground"
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleClick}
          disabled={outOfStock}
          aria-live="polite"
          className="inline-flex w-fit items-center border border-accent bg-accent px-8 py-3 text-sm font-medium tracking-wide text-background transition-colors duration-300 hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:border-white/15 disabled:bg-transparent disabled:text-muted"
        >
          {outOfStock
            ? "Stok Habis"
            : added
              ? "Ditambahkan ✓"
              : "Tambah ke Keranjang"}
        </button>

        <WishlistButton
          productId={product.id}
          productName={product.name}
          variant="button"
        />
      </div>
    </div>
  );
}
