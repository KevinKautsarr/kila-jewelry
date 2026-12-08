"use client";

import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/src/generated/prisma/client";
import { formatRupiah } from "@/src/lib/format";
import WishlistButton from "@/src/components/WishlistButton";

export default function ProductCard({
  product,
  priority = false,
  headingLevel: HeadingTag = "h3",
}: {
  product: Product;
  priority?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Link href={`/produk/${product.id}`} className="group block">
      <div className="relative aspect-square overflow-hidden border border-subtle bg-surface transition-colors duration-300 group-hover:border-accent/60">
        <div className="card-image-zoom relative h-full w-full transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out)]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover ${product.stock <= 0 ? "opacity-50" : ""}`}
            priority={priority}
          />
        </div>

        {product.stock <= 0 ? (
          <span className="absolute left-2.5 top-2.5 border border-white/20 bg-surface/90 px-2 py-0.5 text-label uppercase text-muted">
            Habis
          </span>
        ) : product.stock <= 3 ? (
          <span className="absolute left-2.5 top-2.5 border border-accent/50 bg-surface/90 px-2 py-0.5 text-label uppercase text-accent">
            Tersisa {product.stock}
          </span>
        ) : null}

        <div className="absolute right-1 top-1 z-10">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>

      <div className="mt-3 space-y-1 sm:mt-4">
        <p className="text-label uppercase text-muted">{product.category}</p>
        <HeadingTag className="line-clamp-2 font-serif text-sm text-foreground sm:text-lg">
          {product.name}
        </HeadingTag>
        <p className="text-sm text-foreground">{formatRupiah(product.price)}</p>
      </div>
    </Link>
  );
}
