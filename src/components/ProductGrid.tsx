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

const gridClassName =
  "mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-10 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4";

export default function ProductGrid({
  products,
  headingLevel,
  skipInitialCount = 0,
}: {
  products: Product[];
  headingLevel?: "h2" | "h3";
  skipInitialCount?: number;
}) {
  if (skipInitialCount === 0) {
    return (
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        className={gridClassName}
      >
        {products.map((product, index) => (
          <motion.div key={product.id} variants={item}>
            <ProductCard
              product={product}
              priority={index < 4}
              headingLevel={headingLevel}
            />
          </motion.div>
        ))}
      </motion.div>
    );
  }

  const staticProducts = products.slice(0, skipInitialCount);
  const animatedProducts = products.slice(skipInitialCount);

  return (
    <div className={gridClassName}>
      {staticProducts.map((product, index) => (
        <div key={product.id}>
          <ProductCard
            product={product}
            priority={index < 4}
            headingLevel={headingLevel}
          />
        </div>
      ))}

      {animatedProducts.map((product) => (
        <motion.div
          key={product.id}
          variants={item}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
        >
          <ProductCard product={product} headingLevel={headingLevel} />
        </motion.div>
      ))}
    </div>
  );
}
