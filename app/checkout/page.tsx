"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Building2,
  ChevronDown,
  Landmark,
  MessageCircle,
  QrCode,
  Smartphone,
} from "lucide-react";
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
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Textarea from "@/src/components/ui/Textarea";
import Button from "@/src/components/ui/Button";

type ValidationField =
  | "nama"
  | "email"
  | "telepon"
  | "alamat"
  | "provinsi"
  | "kota"
  | "kodePos";

const paymentMethods = [
  {
    id: "qris",
    label: "QRIS",
    description: "Scan QR dari semua aplikasi bank & e-wallet",
    icon: QrCode,
  },
  {
    id: "va",
    label: "Virtual Account",
    description: "BCA, Mandiri, BNI, BRI — verifikasi otomatis",
    icon: Landmark,
  },
  {
    id: "ewallet",
    label: "GoPay / OVO / DANA / ShopeePay",
    description: "Pembayaran instan lewat aplikasi e-wallet",
    icon: Smartphone,
  },
  {
    id: "transfer",
    label: "Transfer Bank",
    description: "Transfer manual ke rekening BCA KILA",
    icon: Building2,
  },
] as const;

type PaymentMethodId = (typeof paymentMethods)[number]["id"];

function validateFieldValue(
  field: ValidationField,
  value: string
): string | null {
  const trimmed = value.trim();
  switch (field) {
    case "nama":
      return trimmed ? null : "Nama lengkap wajib diisi.";
    case "email":
      if (!trimmed) return "Email wajib diisi.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
        ? null
        : "Email tidak valid.";
    case "telepon": {
      if (!trimmed) return "Nomor telepon wajib diisi.";
      const normalized = trimmed.replace(/[\s-]/g, "");
      return /^(?:\+62|08)\d{8,12}$/.test(normalized)
        ? null
        : "Nomor telepon harus 10–14 digit dan diawali 08 atau +62.";
    }
    case "alamat":
      return trimmed ? null : "Alamat lengkap wajib diisi.";
    case "provinsi":
      return trimmed ? null : "Provinsi wajib dipilih.";
    case "kota":
      return trimmed ? null : "Kota/kabupaten wajib dipilih.";
    case "kodePos":
      if (!trimmed) return "Kode pos wajib diisi.";
      return /^\d{5}$/.test(trimmed) ? null : "Kode pos harus 5 digit angka.";
  }
}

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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("qris");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount: number;
    label: string;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);

  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<ValidationField, string>>
  >({});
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

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        "Halo KILA, saya butuh bantuan untuk checkout pesanan."
      )}`
    : null;

  const handleFieldBlur = (field: ValidationField, value: string) => {
    const err = validateFieldValue(field, value);
    setFieldErrors((prev) => {
      if (!err) {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: err };
    });
  };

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
        <Button href="/katalog" variant="primary" size="lg" className="mt-10">
          Mulai Belanja
        </Button>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const valuesToValidate: Record<ValidationField, string> = {
      nama: effectiveNama,
      email: effectiveEmail,
      telepon,
      alamat,
      provinsi,
      kota,
      kodePos,
    };

    const orderedFields: ValidationField[] = [
      "nama",
      "email",
      "telepon",
      "alamat",
      "provinsi",
      "kota",
      "kodePos",
    ];

    const nextErrors: Partial<Record<ValidationField, string>> = {};
    let firstInvalidField: ValidationField | null = null;

    for (const field of orderedFields) {
      const msg = validateFieldValue(field, valuesToValidate[field]);
      if (msg) {
        nextErrors[field] = msg;
        if (!firstInvalidField) firstInvalidField = field;
      }
    }

    if (firstInvalidField) {
      setFieldErrors(nextErrors);
      setError("Mohon periksa kembali kolom yang masih belum sesuai.");
      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const hasGiftWrap = items.some((item) => item.giftWrap);
    const giftNote = "[Hadiah] Kemas + kartu ucapan";
    const finalCatatan = hasGiftWrap
      ? catatan.trim()
        ? `${giftNote}\n${catatan.trim()}`
        : giftNote
      : catatan;

    const result = await createOrder({
      nama: effectiveNama,
      email: effectiveEmail,
      telepon,
      alamat,
      provinsi,
      kota,
      kodePos,
      catatan: finalCatatan,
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

  const renderSummaryBody = (promoId: string) => (
    <>
      <ul className="mt-6 space-y-4">
        {items.map(({ product, variant, giftWrap, quantity }) => (
          <li
            key={`${product.id}::${variant ?? ""}::${giftWrap ? "gift" : "std"}`}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-subtle bg-background">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-foreground">{product.name}</p>
                <p className="text-xs text-muted">
                  {variant ? `${variant} · ` : ""}
                  &times; {quantity}
                </p>
                {giftWrap && (
                  <p className="text-xs text-accent">
                    Kemas hadiah + kartu ucapan
                  </p>
                )}
              </div>
            </div>
            <span className="shrink-0 text-foreground">
              {formatRupiah(product.price * quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 border-t border-subtle pt-5">
        <Field label="Kode Promo" id={promoId} error={promoError}>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="mis. KILA10"
              value={promoInput}
              onChange={(event) => setPromoInput(event.target.value)}
              className="h-9 min-w-0 flex-1 text-xs uppercase"
            />
            <Button
              type="button"
              onClick={handleApplyPromo}
              disabled={isCheckingPromo || !promoInput.trim()}
              loading={isCheckingPromo}
              variant="secondary"
              size="sm"
            >
              {isCheckingPromo ? "..." : "Pakai"}
            </Button>
          </div>
        </Field>
        {appliedPromo && (
          <div className="mt-2 flex items-center justify-between text-xs text-success">
            <span>
              {appliedPromo.code} ({appliedPromo.label})
            </span>
            <Button
              type="button"
              variant="link"
              onClick={() => {
                setAppliedPromo(null);
                setPromoInput("");
              }}
              className="text-xs"
            >
              Hapus
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-2 border-t border-subtle pt-5 text-sm">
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
            <span className="text-success">-{formatRupiah(discount)}</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-subtle pt-4 text-sm">
        <span className="text-muted">Total</span>
        <span className="font-serif text-lg text-foreground">
          {formatRupiah(finalTotal)}
        </span>
      </div>
    </>
  );

  const errorList = Object.entries(fieldErrors);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
      <CheckoutStepper activeStep={2} />
      <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
        Checkout
      </h1>

      {/* Mobile collapsible order summary */}
      <div className="mt-8 border border-subtle bg-surface lg:hidden">
        <button
          type="button"
          aria-expanded={mobileSummaryOpen}
          onClick={() => setMobileSummaryOpen((open) => !open)}
          className="flex w-full items-center justify-between px-5 py-4 text-left text-sm text-foreground"
        >
          <span className="flex items-center gap-2">
            <span>Lihat ringkasan ({formatRupiah(finalTotal)})</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 text-muted transition-transform duration-[var(--duration-fast)] ${
              mobileSummaryOpen ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </button>
        {mobileSummaryOpen && (
          <div className="border-t border-subtle px-5 pb-6">
            {renderSummaryBody("promoCode-mobile")}
          </div>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-14 lg:mt-12 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-10 lg:col-span-2"
        >
          <fieldset className="space-y-6">
            <legend className="font-serif text-xl text-foreground">
              Kontak
            </legend>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Field
                label="Nama Lengkap"
                id="nama"
                error={fieldErrors.nama}
                required
              >
                <Input
                  type="text"
                  autoComplete="name"
                  value={effectiveNama}
                  onChange={(event) => setNama(event.target.value)}
                  onBlur={() => handleFieldBlur("nama", effectiveNama)}
                />
              </Field>
              <Field
                label="Email"
                id="email"
                error={fieldErrors.email}
                required
              >
                <Input
                  type="email"
                  autoComplete="email"
                  value={effectiveEmail}
                  onChange={(event) => setEmail(event.target.value)}
                  onBlur={() => handleFieldBlur("email", effectiveEmail)}
                />
              </Field>
            </div>

            <Field
              label="Nomor Telepon"
              id="telepon"
              hint="10–14 digit diawali 08 atau +62"
              error={fieldErrors.telepon}
              required
            >
              <Input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="08..."
                value={telepon}
                onChange={(event) => setTelepon(event.target.value)}
                onBlur={() => handleFieldBlur("telepon", telepon)}
              />
            </Field>
          </fieldset>

          <fieldset className="space-y-6 border-t border-subtle pt-8">
            <legend className="font-serif text-xl text-foreground">
              Alamat pengiriman
            </legend>

            <Field
              label="Alamat Lengkap"
              id="alamat"
              error={fieldErrors.alamat}
              required
            >
              <Textarea
                rows={3}
                autoComplete="street-address"
                value={alamat}
                onChange={(event) => setAlamat(event.target.value)}
                onBlur={() => handleFieldBlur("alamat", alamat)}
              />
            </Field>

            <RegionSelect
              provinsi={provinsi}
              kota={kota}
              onProvinsiChange={(val) => {
                setProvinsi(val);
                handleFieldBlur("provinsi", val);
              }}
              onKotaChange={(val) => {
                setKota(val);
                handleFieldBlur("kota", val);
              }}
            />
            {(fieldErrors.provinsi || fieldErrors.kota) && (
              <p className="text-xs text-danger">
                {fieldErrors.provinsi ?? fieldErrors.kota}
              </p>
            )}

            <Field
              label="Kode Pos"
              id="kodePos"
              error={fieldErrors.kodePos}
              required
              className="max-w-xs"
            >
              <Input
                type="text"
                autoComplete="postal-code"
                inputMode="numeric"
                maxLength={5}
                value={kodePos}
                onChange={(event) => setKodePos(event.target.value)}
                onBlur={() => handleFieldBlur("kodePos", kodePos)}
              />
            </Field>

            <Field label="Catatan (opsional)" id="catatan">
              <Textarea
                rows={2}
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
              />
            </Field>
          </fieldset>

          <fieldset className="space-y-4 border-t border-subtle pt-8">
            <legend className="font-serif text-xl text-foreground">
              Pengiriman
            </legend>
            <div className="space-y-3">
              {shippingOptions.map((option) => {
                const cost = calculateShippingCost(option.id, totalPrice);
                const selected = shippingMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start justify-between gap-4 border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                      selected
                        ? "border-accent bg-surface"
                        : "border-control hover:border-accent/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={option.id}
                      checked={selected}
                      onChange={() => setShippingMethod(option.id)}
                      className="sr-only"
                    />
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected ? "border-accent" : "border-control"
                        }`}
                      >
                        {selected && (
                          <span className="h-2 w-2 rounded-full bg-accent" />
                        )}
                      </span>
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
          </fieldset>

          <fieldset className="relative space-y-4 border-t border-subtle pt-8">
            <legend className="font-serif text-xl text-foreground">
              Pembayaran
            </legend>
            <span className="inline-block border border-subtle bg-surface px-2.5 py-1 text-label uppercase text-muted sm:absolute sm:right-0 sm:top-8">
              Simulasi — portofolio
            </span>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const selected = paymentMethod === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                      selected
                        ? "border-accent bg-surface"
                        : "border-control hover:border-accent/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={selected}
                      onChange={() => setPaymentMethod(method.id)}
                      className="sr-only"
                    />
                    <Icon
                      aria-hidden="true"
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        selected ? "text-accent" : "text-muted"
                      }`}
                      strokeWidth={1.5}
                    />
                    <div className="min-w-0">
                      <p className="text-sm text-foreground">{method.label}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {method.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {(error || errorList.length > 0) && (
            <div
              role="alert"
              className="border border-danger/50 bg-surface p-4 text-sm text-danger"
            >
              {error && <p>{error}</p>}
              {errorList.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
                  {errorList.map(([key, msg]) => (
                    <li key={key}>{msg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="space-y-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              className="w-full lg:w-auto"
            >
              {isSubmitting
                ? "Memproses..."
                : `Buat Pesanan · ${formatRupiah(finalTotal)}`}
            </Button>

            {whatsappUrl && (
              <p className="text-xs text-muted">
                Butuh bantuan?{" "}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    strokeWidth={1.5}
                  />
                  Chat WhatsApp
                </a>
              </p>
            )}
          </div>
        </form>

        {/* Desktop sticky order summary */}
        <div className="hidden h-fit border border-subtle bg-surface p-8 lg:sticky lg:top-24 lg:block">
          <h2 className="font-serif text-xl text-foreground">
            Ringkasan Pesanan
          </h2>
          {renderSummaryBody("promoCode-desktop")}
        </div>
      </div>
    </div>
  );
}
