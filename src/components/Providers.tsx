"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "framer-motion";
import { ToastProvider } from "@/src/context/ToastContext";
import { WishlistProvider } from "@/src/context/WishlistContext";
import { CartProvider } from "@/src/context/CartContext";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <WishlistProvider>
            <CartProvider>{children}</CartProvider>
          </WishlistProvider>
        </ToastProvider>
      </MotionConfig>
    </SessionProvider>
  );
}
