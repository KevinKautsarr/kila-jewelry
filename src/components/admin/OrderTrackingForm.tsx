"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateOrderTracking } from "@/src/lib/actions/updateOrderStatus";
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Button from "@/src/components/ui/Button";

const couriers = [
  "JNE Express",
  "J&T Express",
  "SiCepat",
  "Anteraja",
  "PaxEL",
  "Kurir Instan (GoSend/Grab)",
];

export default function OrderTrackingForm({
  orderId,
  initialCourier,
  initialTrackingNumber,
}: {
  orderId: string;
  initialCourier: string | null;
  initialTrackingNumber: string | null;
}) {
  const router = useRouter();
  const [courier, setCourier] = useState(initialCourier ?? "");
  const [trackingNumber, setTrackingNumber] = useState(
    initialTrackingNumber ?? ""
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const result = await updateOrderTracking(orderId, {
        courier,
        trackingNumber,
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Field label="Kurir" id="courier">
            <Input
              list="kila-couriers"
              type="text"
              placeholder="mis. JNE Express"
              value={courier}
              onChange={(event) => setCourier(event.target.value)}
            />
          </Field>
          <datalist id="kila-couriers">
            {couriers.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <Field label="Nomor Resi" id="trackingNumber">
          <Input
            type="text"
            placeholder="mis. JNE1234567890"
            value={trackingNumber}
            onChange={(event) => setTrackingNumber(event.target.value)}
          />
        </Field>
      </div>

      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p className="text-xs text-success">
          Informasi resi pengiriman disimpan.
        </p>
      )}

      <Button type="submit" variant="secondary" size="sm" loading={isPending}>
        {isPending ? "Menyimpan..." : "Simpan Resi"}
      </Button>
    </form>
  );
}
