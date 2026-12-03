"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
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
      <div className="relative aspect-square overflow-hidden border border-white/10 bg-surface transition-colors duration-300 group-hover:border-accent/60">
        <motion.div
          className="relative h-full w-full"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={`object-cover ${product.stock <= 0 ? "opacity-50" : ""}`}
            priority={priority}
          />
        </motion.div>

        {product.stock <= 0 ? (
          <span className="absolute left-3 top-3 border border-white/20 bg-surface/90 px-2.5 py-1 text-[10px] uppercase tracking-widest text-muted">
            Habis
          </span>
        ) : product.stock <= 3 ? (
          <span className="absolute left-3 top-3 border border-accent/50 bg-surface/90 px-2.5 py-1 text-[10px] uppercase tracking-widest text-accent">
            Tersisa {product.stock}
          </span>
        ) : null}

        <div className="absolute right-3 top-3 z-10">
          <WishlistButton productId={product.id} productName={product.name} />
        </div>
      </div>

      <div className="mt-4 space-y-1">
        <p className="text-xs uppercase tracking-widest text-muted">
          {product.category}
        </p>
        <HeadingTag className="font-serif text-lg text-foreground">
          {product.name}
        </HeadingTag>
        <p className="text-sm text-muted">{formatRupiah(product.price)}</p>
      </div>
    </Link>
  );
}
