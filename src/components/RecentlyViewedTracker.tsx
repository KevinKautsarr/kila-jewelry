"use client";

import { useEffect } from "react";

const STORAGE_KEY = "kila-recently-viewed";
const MAX_ITEMS = 6;

export default function RecentlyViewedTracker({
  productId,
}: {
  productId: string;
}) {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const existing: string[] = raw ? JSON.parse(raw) : [];
      const filtered = Array.isArray(existing)
        ? existing.filter((id) => typeof id === "string" && id !== productId)
        : [];
      const next = [productId, ...filtered].slice(0, MAX_ITEMS);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [productId]);

  return null;
}
