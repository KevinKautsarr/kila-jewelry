"use client";

import type { Product } from "@/src/generated/prisma/client";
import { useWishlist } from "@/src/context/WishlistContext";
import ProductCard from "@/src/components/ProductCard";
import Button from "@/src/components/ui/Button";

export default function WishlistGrid({ products }: { products: Product[] }) {
  const { wishlistIds } = useWishlist();
  const savedProducts = products.filter((product) =>
    wishlistIds.includes(product.id)
  );

  if (savedProducts.length === 0) {
    return (
      <div className="mt-14 border border-subtle p-10 text-center">
        <p className="font-serif text-xl text-foreground">
          Wishlist kamu masih kosong
        </p>
        <p className="mt-2 text-sm text-muted">
          Tekan ikon hati pada produk yang kamu sukai untuk menyimpannya di
          sini.
        </p>
        <Button href="/katalog" variant="secondary" size="lg" className="mt-8">
          Jelajahi Katalog
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {savedProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
