"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateOrderTracking } from "@/src/lib/actions/updateOrderStatus";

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
          <label
            htmlFor="courier"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Kurir
          </label>
          <input
            id="courier"
            list="kila-couriers"
            type="text"
            placeholder="mis. JNE Express"
            value={courier}
            onChange={(event) => setCourier(event.target.value)}
            className="mt-2 w-full border border-white/15 bg-transparent px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-white/40"
          />
          <datalist id="kila-couriers">
            {couriers.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div>
          <label
            htmlFor="trackingNumber"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Nomor Resi
          </label>
          <input
            id="trackingNumber"
            type="text"
            placeholder="mis. JNE1234567890"
            value={trackingNumber}
            onChange={(event) => setTrackingNumber(event.target.value)}
            className="mt-2 w-full border border-white/15 bg-transparent px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-white/40"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
      {saved && (
        <p className="text-xs text-foreground">
          Informasi resi pengiriman disimpan.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="border border-white/30 px-6 py-2 text-xs uppercase tracking-widest text-foreground transition-colors hover:bg-white hover:text-black disabled:opacity-50"
      >
        {isPending ? "Menyimpan..." : "Simpan Resi"}
      </button>
    </form>
  );
}
