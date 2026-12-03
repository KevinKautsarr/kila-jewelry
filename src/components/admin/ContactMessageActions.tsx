"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteContactMessage,
  toggleContactMessageRead,
} from "@/src/lib/actions/contactMessage";

export default function ContactMessageActions({
  id,
  isRead,
}: {
  id: string;
  isRead: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleContactMessageRead(id, !isRead);
      router.refresh();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteContactMessage(id);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-4 text-xs">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className="text-muted underline transition-colors hover:text-foreground disabled:opacity-50"
      >
        {isRead ? "Tandai Belum Dibaca" : "Tandai Dibaca"}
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
