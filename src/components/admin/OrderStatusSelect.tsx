"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { orderStatuses } from "@/src/lib/orderStatus";
import { updateOrderStatus } from "@/src/lib/actions/updateOrderStatus";
import Select from "@/src/components/ui/Select";

export default function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleChange = (value: string) => {
    setStatus(value);
    setError(null);
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, value);
      if (!result.success) {
        setError(result.error);
        setStatus(currentStatus);
        return;
      }
      router.refresh();
    });
  };

  return (
    <div>
      <Select
        value={status}
        onChange={(event) => handleChange(event.target.value)}
        disabled={isPending}
        aria-label="Status pesanan"
        className="h-10 w-auto"
      >
        {orderStatuses.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-background"
          >
            {option.label}
          </option>
        ))}
      </Select>
      {error && (
        <p role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
