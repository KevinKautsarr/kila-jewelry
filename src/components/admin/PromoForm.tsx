"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createPromoCode } from "@/src/lib/actions/managePromo";

export default function PromoForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">(
    "percent"
  );
  const [discountValue, setDiscountValue] = useState("");
  const [minPurchase, setMinPurchase] = useState("0");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await createPromoCode({
      code,
      discountType,
      discountValue: Number(discountValue),
      minPurchase: Number(minPurchase || 0),
    });

    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    setCode("");
    setDiscountValue("");
    setMinPurchase("0");
    setIsSubmitting(false);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 grid grid-cols-1 gap-4 border border-white/10 p-6 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div>
        <label
          htmlFor="promo-code"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Kode Promo
        </label>
        <input
          id="promo-code"
          type="text"
          required
          placeholder="mis. KILA15"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm uppercase text-foreground outline-none transition-colors focus:border-white/40"
        />
      </div>

      <div>
        <label
          htmlFor="promo-type"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Tipe
        </label>
        <select
          id="promo-type"
          value={discountType}
          onChange={(event) =>
            setDiscountType(event.target.value as "percent" | "fixed")
          }
          className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-white/40"
        >
          <option value="percent" className="bg-background">
            Persentase (%)
          </option>
          <option value="fixed" className="bg-background">
            Nominal (Rp)
          </option>
        </select>
      </div>

      <div>
        <label
          htmlFor="promo-value"
          className="text-xs uppercase tracking-widest text-muted"
        >
          {discountType === "percent" ? "Diskon (%)" : "Potongan (Rp)"}
        </label>
        <input
          id="promo-value"
          type="number"
          required
          min={1}
          max={discountType === "percent" ? 100 : undefined}
          placeholder={discountType === "percent" ? "10" : "150000"}
          value={discountValue}
          onChange={(event) => setDiscountValue(event.target.value)}
          className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-white/40"
        />
      </div>

      <div>
        <label
          htmlFor="promo-min"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Min. Belanja (Rp)
        </label>
        <input
          id="promo-min"
          type="number"
          min={0}
          value={minPurchase}
          onChange={(event) => setMinPurchase(event.target.value)}
          className="mt-2 w-full border border-white/15 bg-transparent px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-white/40"
        />
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full border border-white/30 px-4 py-2 text-xs uppercase tracking-widest text-foreground transition-colors hover:bg-white hover:text-black disabled:opacity-50"
        >
          {isSubmitting ? "Menyimpan..." : "+ Buat Promo"}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-400 sm:col-span-2 lg:col-span-5">
          {error}
        </p>
      )}
    </form>
  );
}
