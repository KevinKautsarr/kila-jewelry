"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/src/context/CartContext";
import { useToast } from "@/src/context/ToastContext";
import { formatRupiah } from "@/src/lib/format";
import { createOrder } from "@/src/lib/actions/createOrder";
import { validatePromoCode } from "@/src/lib/actions/promo";
import {
  calculateShippingCost,
  shippingOptions,
  type ShippingMethodId,
} from "@/src/lib/shipping";
import RegionSelect from "@/src/components/RegionSelect";
import CheckoutStepper from "@/src/components/CheckoutStepper";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, totalPrice, clearCart } = useCart();
  const { showToast } = useToast();

  const [nama, setNama] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [telepon, setTelepon] = useState("");
  const [alamat, setAlamat] = useState("");
  const [provinsi, setProvinsi] = useState("");
  const [kota, setKota] = useState("");
  const [kodePos, setKodePos] = useState("");
  const [catatan, setCatatan] = useState("");
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethodId>("reguler");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount: number;
    label: string;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    let active = true;
    fetch("/api/account/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            profile?: {
              telepon?: string | null;
              alamat?: string | null;
              provinsi?: string | null;
              kota?: string | null;
              kodePos?: string | null;
            } | null;
          } | null
        ) => {
          if (!active || !data?.profile) return;
          const p = data.profile;
          if (p.telepon) setTelepon((cur) => cur || p.telepon || "");
          if (p.alamat) setAlamat((cur) => cur || p.alamat || "");
          if (p.provinsi) setProvinsi((cur) => cur || p.provinsi || "");
          if (p.kota) setKota((cur) => cur || p.kota || "");
          if (p.kodePos) setKodePos((cur) => cur || p.kodePos || "");
        }
      )
      .catch(() => {
        // ignore prefill errors
      });
    return () => {
      active = false;
    };
  }, [session?.user]);

  const effectiveNama = nama ?? session?.user?.name ?? "";
  const effectiveEmail = email ?? session?.user?.email ?? "";
  const shippingCost = calculateShippingCost(shippingMethod, totalPrice);
  const discount = appliedPromo ? appliedPromo.discount : 0;
  const finalTotal = Math.max(0, totalPrice + shippingCost - discount);

  const handleApplyPromo = async () => {
    setPromoError(null);
    setIsCheckingPromo(true);
    const result = await validatePromoCode(promoInput, totalPrice);
    setIsCheckingPromo(false);

    if (!result.valid) {
      setAppliedPromo(null);
      setPromoError(result.error);
      return;
    }

    setAppliedPromo({
      code: result.code,
      discount: result.discount,
      label: result.label,
    });
    showToast(`Promo ${result.code} berhasil diterapkan`);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-32 text-center">
        <h1 className="font-serif text-3xl text-foreground sm:text-4xl">
          Keranjang kamu masih kosong
        </h1>
        <p className="mt-4 max-w-sm text-muted">
          Tambahkan produk ke keranjang terlebih dahulu sebelum melanjutkan
          ke checkout.
        </p>
        <Link
          href="/katalog"
          className="mt-10 inline-flex items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black"
        >
          Mulai Belanja
        </Link>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await createOrder({
      nama: effectiveNama,
      email: effectiveEmail,
      telepon,
      alamat,
      provinsi,
      kota,
      kodePos,
      catatan,
      shippingMethod,
      promoCode: appliedPromo?.code,
      items: items.map((item) => ({
        productId: item.product.id,
        variant: item.variant,
        quantity: item.quantity,
      })),
    });

    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    clearCart();
    router.push(`/pesanan/${result.orderId}`);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10">
      <CheckoutStepper activeStep={2} />
      <h1 className="font-serif text-4xl text-foreground sm:text-5xl">
        Checkout
      </h1>

      <div className="mt-14 grid grid-cols-1 gap-16 lg:grid-cols-3">
        <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-2">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nama"
                className="text-xs uppercase tracking-widest text-muted"
              >
                Nama Lengkap
              </label>
              <input
                id="nama"
                type="text"
                required
                value={effectiveNama}
                onChange={(event) => setNama(event.target.value)}
                className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
              />
            </div>
            <div>
              <label
                htmlFor="email"
                className="text-xs uppercase tracking-widest text-muted"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={effectiveEmail}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="telepon"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Nomor Telepon
            </label>
            <input
              id="telepon"
              type="tel"
              required
              value={telepon}
              onChange={(event) => setTelepon(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <label
              htmlFor="alamat"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Alamat Lengkap
            </label>
            <textarea
              id="alamat"
              required
              rows={3}
              value={alamat}
              onChange={(event) => setAlamat(event.target.value)}
              className="mt-2 w-full resize-none border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <RegionSelect
            provinsi={provinsi}
            kota={kota}
            onProvinsiChange={setProvinsi}
            onKotaChange={setKota}
          />

          <div className="max-w-xs">
            <label
              htmlFor="kodePos"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Kode Pos
            </label>
            <input
              id="kodePos"
              type="text"
              required
              value={kodePos}
              onChange={(event) => setKodePos(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <label
              htmlFor="catatan"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Catatan (opsional)
            </label>
            <textarea
              id="catatan"
              rows={2}
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              className="mt-2 w-full resize-none border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-muted">
              Layanan Pengiriman
            </p>
            <div className="mt-3 space-y-3">
              {shippingOptions.map((option) => {
                const cost = calculateShippingCost(option.id, totalPrice);
                const selected = shippingMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start justify-between gap-4 border p-4 transition-colors ${
                      selected
                        ? "border-accent bg-surface"
                        : "border-white/15 hover:border-accent/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value={option.id}
                        checked={selected}
                        onChange={() => setShippingMethod(option.id)}
                        className="mt-1 accent-accent"
                      />
                      <div>
                        <p className="text-sm text-foreground">{option.label}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {option.description}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm text-foreground">
                      {cost === 0 ? "Gratis" : formatRupiah(cost)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-muted">
              Metode Pembayaran
            </p>
            <p className="mt-2 text-sm text-foreground">
              Transfer Bank (dummy) — detail rekening akan dikirim melalui
              email setelah pesanan dibuat.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center border border-accent bg-accent px-8 py-3 text-sm font-medium tracking-wide text-background transition-colors duration-300 hover:border-accent-hover hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Memproses..." : "Buat Pesanan"}
          </button>
        </form>

        <div className="h-fit border border-white/10 bg-surface p-8 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl text-foreground">
            Ringkasan Pesanan
          </h2>
          <ul className="mt-6 space-y-4">
            {items.map(({ product, variant, quantity }) => (
              <li
                key={`${product.id}::${variant ?? ""}`}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <span className="text-muted">
                  {product.name}
                  {variant ? ` (${variant})` : ""} &times; {quantity}
                </span>
                <span className="text-foreground">
                  {formatRupiah(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-white/10 pt-5">
            <label
              htmlFor="promoCode"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Kode Promo
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="promoCode"
                type="text"
                placeholder="mis. KILA10"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
                className="min-w-0 flex-1 border border-white/15 bg-transparent px-3 py-2 text-xs uppercase text-foreground outline-none transition-colors focus:border-white/40"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                disabled={isCheckingPromo || !promoInput.trim()}
                className="border border-white/25 px-4 py-2 text-xs uppercase tracking-widest text-foreground transition-colors hover:bg-white hover:text-black disabled:opacity-50"
              >
                {isCheckingPromo ? "..." : "Pakai"}
              </button>
            </div>
            {promoError && (
              <p className="mt-2 text-xs text-red-400">{promoError}</p>
            )}
            {appliedPromo && (
              <div className="mt-2 flex items-center justify-between text-xs text-foreground">
                <span>
                  {appliedPromo.code} ({appliedPromo.label})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedPromo(null);
                    setPromoInput("");
                  }}
                  className="text-muted underline hover:text-foreground"
                >
                  Hapus
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="text-foreground">{formatRupiah(totalPrice)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Ongkos Kirim</span>
              <span className="text-foreground">
                {shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-muted">Diskon</span>
                <span className="text-foreground">
                  -{formatRupiah(discount)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
            <span className="text-muted">Total</span>
            <span className="font-serif text-lg text-foreground">
              {formatRupiah(finalTotal)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
