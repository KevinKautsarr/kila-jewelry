"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/src/context/ToastContext";

export default function CopyButton({
  value,
  label = "Salin",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast(`${label} disalin ke clipboard`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Salin ${label}`}
      className="inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
      )}
    </button>
  );
}
