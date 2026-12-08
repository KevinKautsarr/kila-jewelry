"use client";

import { useState } from "react";
import { useCart } from "@/src/context/CartContext";
import type { Product } from "@/src/generated/prisma/client";
import WishlistButton from "@/src/components/WishlistButton";
import Button from "@/src/components/ui/Button";
import Chip from "@/src/components/ui/Chip";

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
            {variants.map((variant) => (
              <Chip
                key={variant}
                variant="choice"
                active={selectedVariant === variant}
                onClick={() => setSelectedVariant(variant)}
              >
                {variant}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={handleClick}
          disabled={outOfStock}
          aria-live="polite"
          variant="primary"
          size="lg"
        >
          {outOfStock
            ? "Stok Habis"
            : added
              ? "Ditambahkan ✓"
              : "Tambah ke Keranjang"}
        </Button>

        <WishlistButton
          productId={product.id}
          productName={product.name}
          variant="button"
        />
      </div>
    </div>
  );
}
