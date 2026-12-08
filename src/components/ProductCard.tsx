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
  const images = product.images ?? [];
  const candidateSecond =
    images[1] && images[1] !== product.image
      ? images[1]
      : images.find((img) => img && img !== product.image);
  const secondaryImage = candidateSecond || null;

  return (
    <article className="group relative">
      <div className="aspect-product relative overflow-hidden border border-subtle bg-surface transition-colors duration-300 group-hover:border-accent/60">
        <div className="card-image-zoom relative h-full w-full transition-transform duration-[var(--duration-slow)] ease-[var(--ease-out)]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover object-center ${
              secondaryImage
                ? "card-image-primary-has-secondary transition-opacity duration-300"
                : ""
            } ${product.stock <= 0 ? "grayscale-[60%]" : ""}`}
            priority={priority}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} — on-model`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              className={`card-image-secondary object-cover object-center ${
                product.stock <= 0 ? "grayscale-[60%]" : ""
              }`}
            />
          )}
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
          <Link
            href={`/produk/${product.id}`}
            className="after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </HeadingTag>
        <p className="text-sm text-foreground">{formatRupiah(product.price)}</p>
        {product.stock <= 0 ? (
          <p className="text-xs text-subtle">Stok habis</p>
        ) : product.stock <= 3 ? (
          <p className="text-xs text-accent">Sisa {product.stock}</p>
        ) : null}
      </div>
    </article>
  );
}
