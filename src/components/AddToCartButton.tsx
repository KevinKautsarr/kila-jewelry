"use client";

import { useState } from "react";
import { useCart } from "@/src/context/CartContext";
import type { Product } from "@/src/generated/prisma/client";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart, openDrawer } = useCart();
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleClick = () => {
    if (outOfStock) return;
    addToCart(product);
    openDrawer();
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={outOfStock}
      aria-live="polite"
      className="mt-10 inline-flex w-fit items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:border-white/15 disabled:text-muted disabled:hover:bg-transparent"
    >
      {outOfStock
        ? "Stok Habis"
        : added
          ? "Ditambahkan ✓"
          : "Tambah ke Keranjang"}
    </button>
  );
}
