"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/src/context/CartContext";
import { formatRupiah } from "@/src/lib/format";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Belanja"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-surface text-foreground"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <h2 className="font-serif text-xl text-foreground">Keranjang</h2>
                {totalItems > 0 && (
                  <span className="text-xs uppercase tracking-widest text-muted">
                    ({totalItems})
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup keranjang"
                className="p-1 text-muted transition-colors hover:text-foreground"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <ShoppingBag
                  aria-hidden="true"
                  className="h-10 w-10 text-muted/50"
                  strokeWidth={1.25}
                />
                <p className="mt-5 font-serif text-xl text-foreground">
                  Keranjang masih kosong
                </p>
                <p className="mt-2 max-w-xs text-sm text-muted">
                  Jelajahi koleksi perhiasan minimalis kami dan temukan karya favoritmu.
                </p>
                <Link
                  href="/katalog"
                  onClick={closeDrawer}
                  className="mt-8 inline-flex items-center border border-accent bg-accent px-7 py-3 text-sm font-medium tracking-wide text-background transition-colors duration-300 hover:border-accent-hover hover:bg-accent-hover"
                >
                  Jelajahi Katalog
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <ul className="divide-y divide-white/10">
                    {items.map(({ product, variant, quantity }) => (
                      <li
                        key={`${product.id}::${variant ?? ""}`}
                        className="flex gap-4 py-5"
                      >
                        <Link
                          href={`/produk/${product.id}`}
                          onClick={closeDrawer}
                          className="relative h-20 w-20 shrink-0 overflow-hidden border border-white/10"
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/produk/${product.id}`}
                                onClick={closeDrawer}
                                className="block truncate font-serif text-base text-foreground hover:underline"
                              >
                                {product.name}
                              </Link>
                              <p className="mt-0.5 text-xs uppercase tracking-widest text-muted">
                                {product.category}
                                {variant ? ` · ${variant}` : ""}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id, variant)}
                              aria-label={`Hapus ${product.name}`}
                              className="p-1 text-muted transition-colors hover:text-foreground"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-white/15">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(product.id, quantity - 1, variant)
                                }
                                aria-label={`Kurangi jumlah ${product.name}`}
                                className="px-2.5 py-1 text-muted transition-colors hover:text-foreground"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-2.5 text-xs tabular-nums text-foreground">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(product.id, quantity + 1, variant)
                                }
                                aria-label={`Tambah jumlah ${product.name}`}
                                className="px-2.5 py-1 text-muted transition-colors hover:text-foreground"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <p className="text-sm text-foreground">
                              {formatRupiah(product.price * quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-white/10 px-6 py-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-serif text-lg text-foreground">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    Pengemasan eksklusif KILA sudah termasuk di setiap pesanan.
                  </p>

                  <div className="mt-5 flex flex-col gap-3">
                    <Link
                      href="/checkout"
                      onClick={closeDrawer}
                      className="flex w-full items-center justify-center border border-accent bg-accent px-6 py-3 text-sm font-medium tracking-wide text-background transition-colors hover:border-accent-hover hover:bg-accent-hover"
                    >
                      Lanjut ke Checkout
                    </Link>
                    <Link
                      href="/keranjang"
                      onClick={closeDrawer}
                      className="flex w-full items-center justify-center border border-white/20 px-6 py-3 text-sm tracking-wide text-foreground transition-colors hover:border-accent hover:text-accent"
                    >
                      Lihat Keranjang
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
