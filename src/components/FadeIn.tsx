"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION_SLOW, EASE_OUT } from "@/src/lib/motion";

const fadeUp = {
  hidden: { opacity: 0.001, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION_SLOW, ease: EASE_OUT },
  },
};

export default function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={fadeUp}
      transition={{ duration: DURATION_SLOW, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
