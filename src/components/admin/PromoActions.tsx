"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deletePromoCode,
  togglePromoCode,
} from "@/src/lib/actions/managePromo";

export default function PromoActions({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await togglePromoCode(id, !isActive);
      router.refresh();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deletePromoCode(id);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center justify-end gap-4 text-xs">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className="text-muted underline transition-colors hover:text-foreground disabled:opacity-50"
      >
        {isActive ? "Nonaktifkan" : "Aktifkan"}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="text-red-400 underline transition-opacity hover:opacity-80 disabled:opacity-50"
      >
        Hapus
      </button>
    </div>
  );
}
