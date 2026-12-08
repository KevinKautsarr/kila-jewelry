"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useCart } from "@/src/context/CartContext";
import { formatRupiah } from "@/src/lib/format";
import type { Product } from "@/src/generated/prisma/client";
import WishlistButton from "@/src/components/WishlistButton";
import RingSizeGuideModal from "@/src/components/RingSizeGuideModal";
import Button from "@/src/components/ui/Button";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addToCart, openDrawer } = useCart();
  const variants = product.variants ?? [];
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    variants[0]
  );
  // TODO: Simpan opsi hadiah ke catatan pesanan / CartItem jika schema diperluas.
  const [giftWrap, setGiftWrap] = useState(false);
  const [added, setAdded] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const groupLabelId = useId();
  const giftCheckboxId = useId();
  const primaryBuyRef = useRef<HTMLDivElement>(null);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const outOfStock = product.stock <= 0;

  useEffect(() => {
    const target = primaryBuyRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    if (outOfStock) return;
    addToCart(product, selectedVariant);
    openDrawer();
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleRadioKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (variants.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % variants.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + variants.length) % variants.length;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setSelectedVariant(variants[nextIndex]);
      radioRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <>
      <div className="mt-8">
        {variants.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between gap-4">
              <span
                id={groupLabelId}
                className="text-label uppercase text-muted"
              >
                Ukuran
              </span>
              {product.category === "cincin" && <RingSizeGuideModal compact />}
            </div>

            <div
              role="radiogroup"
              aria-labelledby={groupLabelId}
              className="mt-3 flex flex-wrap gap-2"
            >
              {variants.map((variant, index) => {
                const isSelected = selectedVariant === variant;
                return (
                  <button
                    key={variant}
                    ref={(el) => {
                      radioRefs.current[index] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelectedVariant(variant)}
                    onKeyDown={(event) => handleRadioKeyDown(event, index)}
                    className={`inline-flex h-10 min-w-10 items-center justify-center border px-4 text-label uppercase transition-colors duration-[var(--duration-fast)] ${
                      isSelected
                        ? "border-accent bg-accent text-background"
                        : "border-control text-muted hover:border-accent/60 hover:text-foreground"
                    }`}
                  >
                    {variant}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {variants.length === 0 && product.category === "cincin" && (
          <div className="mb-4">
            <RingSizeGuideModal compact />
          </div>
        )}

        <label
          htmlFor={giftCheckboxId}
          className="mb-6 flex cursor-pointer items-center gap-3 text-sm text-muted"
        >
          <input
            id={giftCheckboxId}
            type="checkbox"
            checked={giftWrap}
            onChange={(event) => setGiftWrap(event.target.checked)}
            className="h-4 w-4 accent-accent"
          />
          <span>Kemas sebagai hadiah + kartu ucapan</span>
        </label>

        <div ref={primaryBuyRef} className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={handleClick}
            disabled={outOfStock}
            aria-live="polite"
            variant="primary"
            size="lg"
          >
            {outOfStock
              ? "Stok Habis"
              : added
                ? "Ditambahkan ✓"
                : "Tambah ke Keranjang"}
          </Button>

          <WishlistButton
            productId={product.id}
            productName={product.name}
            variant="button"
          />
        </div>
      </div>

      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-subtle bg-surface/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-serif text-sm text-foreground">
                {product.name}
              </p>
              <p className="text-xs text-accent">
                {formatRupiah(product.price)}
              </p>
            </div>
            <Button
              type="button"
              onClick={handleClick}
              disabled={outOfStock}
              variant="primary"
              size="md"
              className="shrink-0"
            >
              {outOfStock ? "Habis" : added ? "Ditambahkan" : "Tambah"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
