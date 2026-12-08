"use client";

import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/src/context/CartContext";
import { formatRupiah } from "@/src/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/src/lib/shipping";
import Button from "@/src/components/ui/Button";
import IconButton from "@/src/components/ui/IconButton";
import Dialog from "@/src/components/ui/Dialog";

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

  const title = totalItems > 0 ? `Keranjang (${totalItems})` : "Keranjang";
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - totalPrice
  );
  const shippingProgress = Math.min(
    100,
    Math.round((totalPrice / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <Dialog
      open={isDrawerOpen}
      onClose={closeDrawer}
      title={title}
      side="right"
    >
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <ShoppingBag
            aria-hidden="true"
            className="h-10 w-10 text-subtle"
            strokeWidth={1.25}
          />
          <p className="mt-5 font-serif text-xl text-foreground">
            Keranjang masih kosong
          </p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Jelajahi koleksi perhiasan minimalis kami dan temukan karya favoritmu.
          </p>
          <Button
            href="/katalog"
            onClick={closeDrawer}
            variant="primary"
            size="lg"
            className="mt-8"
          >
            Jelajahi Katalog
          </Button>
        </div>
      ) : (
        <>
          <div className="border-b border-subtle px-6 py-4">
            <p className="text-xs text-muted">
              {remainingForFreeShipping > 0 ? (
                <>
                  Tambah{" "}
                  <span className="font-medium text-accent">
                    {formatRupiah(remainingForFreeShipping)}
                  </span>{" "}
                  lagi untuk gratis ongkir
                </>
              ) : (
                <span className="text-accent">
                  Selamat! Kamu mendapatkan gratis ongkir Reguler
                </span>
              )}
            </p>
            <div
              aria-hidden="true"
              className="mt-2.5 h-1 w-full overflow-hidden bg-subtle"
            >
              <div
                className="h-full bg-accent transition-all duration-[var(--duration-base)]"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            <ul className="divide-y divide-white/10">
              {items.map(({ product, variant, giftWrap, quantity }) => (
                <li
                  key={`${product.id}::${variant ?? ""}::${giftWrap ? "gift" : "std"}`}
                  className="flex gap-4 py-5"
                >
                  <Link
                    href={`/produk/${product.id}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-20 shrink-0 overflow-hidden border border-subtle"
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
                        {giftWrap && (
                          <p className="mt-0.5 text-xs text-accent">
                            Kemas hadiah + kartu ucapan
                          </p>
                        )}
                      </div>
                      <IconButton
                        label={`Hapus ${product.name}`}
                        onClick={() =>
                          removeFromCart(product.id, variant, giftWrap)
                        }
                        className="-mr-2 -mt-2 text-muted"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </IconButton>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-control">
                        <IconButton
                          label={`Kurangi jumlah ${product.name}`}
                          onClick={() =>
                            updateQuantity(
                              product.id,
                              quantity - 1,
                              variant,
                              giftWrap
                            )
                          }
                          className="text-muted"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </IconButton>
                        <span className="px-2 text-xs tabular-nums text-foreground">
                          {quantity}
                        </span>
                        <IconButton
                          label={`Tambah jumlah ${product.name}`}
                          onClick={() =>
                            updateQuantity(
                              product.id,
                              quantity + 1,
                              variant,
                              giftWrap
                            )
                          }
                          className="text-muted"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </IconButton>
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

          <div className="border-t border-subtle px-6 py-6">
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
              <Button
                href="/checkout"
                onClick={closeDrawer}
                variant="primary"
                fullWidth
              >
                Lanjut ke Checkout
              </Button>
              <Button
                href="/keranjang"
                onClick={closeDrawer}
                variant="secondary"
                fullWidth
              >
                Lihat Keranjang
              </Button>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
