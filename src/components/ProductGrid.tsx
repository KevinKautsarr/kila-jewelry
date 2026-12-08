"use client";

import { motion } from "framer-motion";
import type { Product } from "@/src/generated/prisma/client";
import { DURATION_SLOW, EASE_OUT } from "@/src/lib/motion";
import ProductCard from "@/src/components/ProductCard";

const container = {
  hidden: { opacity: 0.001 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0.001, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION_SLOW, ease: EASE_OUT },
  },
};

export default function ProductGrid({
  products,
  headingLevel,
  skipInitialCount = 0,
}: {
  products: Product[];
  headingLevel?: "h2" | "h3";
  skipInitialCount?: number;
}) {
  const staticProducts =
    skipInitialCount > 0 ? products.slice(0, skipInitialCount) : [];
  const animatedProducts =
    skipInitialCount > 0 ? products.slice(skipInitialCount) : products;

  return (
    <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {staticProducts.map((product, index) => (
        <div key={product.id}>
          <ProductCard
            product={product}
            priority={index < 4}
            headingLevel={headingLevel}
          />
        </div>
      ))}

      {animatedProducts.length > 0 && (
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="contents"
        >
          {animatedProducts.map((product, index) => (
            <motion.div key={product.id} variants={item}>
              <ProductCard
                product={product}
                priority={skipInitialCount === 0 && index < 4}
                headingLevel={headingLevel}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
