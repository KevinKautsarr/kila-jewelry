"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/src/lib/shipping";
import { RETURN_DAYS } from "@/src/lib/policy";
import { formatRupiah } from "@/src/lib/format";

const STORAGE_KEY = "kila-announcement-dismissed";

export default function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        if (window.localStorage.getItem(STORAGE_KEY) === "1") {
          setDismissed(true);
        }
      } catch {
        // ignore storage access errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage access errors
    }
  };

  if (dismissed) return null;

  return (
    <div className="relative flex h-9 items-center justify-center border-b border-subtle bg-surface px-10 text-center text-label uppercase text-muted">
      <p>
        Gratis ongkir di atas {formatRupiah(FREE_SHIPPING_THRESHOLD)}
        <span className="hidden sm:inline">
          {" · "}Retur {RETURN_DAYS} hari
        </span>
      </p>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Tutup pengumuman"
        className="absolute right-2 flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-foreground"
      >
        <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}
