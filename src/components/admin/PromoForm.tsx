"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createPromoCode } from "@/src/lib/actions/managePromo";
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Select from "@/src/components/ui/Select";
import Button from "@/src/components/ui/Button";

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
      className="mt-6 grid grid-cols-1 gap-4 border border-subtle p-6 sm:grid-cols-2 lg:grid-cols-5"
    >
      <Field label="Kode Promo" id="promo-code" required>
        <Input
          type="text"
          placeholder="mis. KILA15"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          className="h-10 uppercase"
        />
      </Field>

      <Field label="Tipe" id="promo-type">
        <Select
          value={discountType}
          onChange={(event) =>
            setDiscountType(event.target.value as "percent" | "fixed")
          }
          className="h-10"
        >
          <option value="percent" className="bg-background">
            Persentase (%)
          </option>
          <option value="fixed" className="bg-background">
            Nominal (Rp)
          </option>
        </Select>
      </Field>

      <Field
        label={discountType === "percent" ? "Diskon (%)" : "Potongan (Rp)"}
        id="promo-value"
        required
      >
        <Input
          type="number"
          min={1}
          max={discountType === "percent" ? 100 : undefined}
          placeholder={discountType === "percent" ? "10" : "150000"}
          value={discountValue}
          onChange={(event) => setDiscountValue(event.target.value)}
          className="h-10"
        />
      </Field>

      <Field label="Min. Belanja (Rp)" id="promo-min">
        <Input
          type="number"
          min={0}
          value={minPurchase}
          onChange={(event) => setMinPurchase(event.target.value)}
          className="h-10"
        />
      </Field>

      <div className="flex items-end">
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          loading={isSubmitting}
          className="h-10 text-xs uppercase tracking-widest"
        >
          {isSubmitting ? "Menyimpan..." : "+ Buat Promo"}
        </Button>
      </div>

      {error && (
        <p
          role="alert"
          className="text-xs text-danger sm:col-span-2 lg:col-span-5"
        >
          {error}
        </p>
      )}
    </form>
  );
}
