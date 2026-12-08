"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/src/context/WishlistContext";
import { useToast } from "@/src/context/ToastContext";

export default function WishlistButton({
  productId,
  productName,
  variant = "icon",
}: {
  productId: string;
  productName: string;
  variant?: "icon" | "button";
}) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const active = isWishlisted(productId);

  const handleToggle = () => {
    toggleWishlist(productId);
    showToast(
      active
        ? `${productName} dihapus dari wishlist`
        : `${productName} disimpan ke wishlist`
    );
  };

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={active}
        className="inline-flex h-13 items-center gap-2 border border-strong px-6 text-sm tracking-wide text-foreground transition-colors duration-[var(--duration-fast)] hover:border-accent hover:text-accent"
      >
        <Heart
          className={`h-4 w-4 ${active ? "fill-accent text-accent" : ""}`}
          strokeWidth={1.5}
        />
        {active ? "Tersimpan di Wishlist" : "Simpan ke Wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        handleToggle();
      }}
      aria-label={
        active
          ? `Hapus ${productName} dari wishlist`
          : `Simpan ${productName} ke wishlist`
      }
      aria-pressed={active}
      className="flex h-11 w-11 items-center justify-center"
    >
      <span className="flex h-8 w-8 items-center justify-center border border-control bg-surface/85 text-foreground backdrop-blur-sm transition-colors hover:border-accent/60">
        <Heart
          className={`h-3.5 w-3.5 ${active ? "fill-accent text-accent" : ""}`}
          strokeWidth={1.5}
        />
      </span>
    </button>
  );
}
