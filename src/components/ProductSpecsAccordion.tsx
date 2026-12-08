"use client";

import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";

interface SpecItem {
  label: string;
  value: string;
}

export default function ProductSpecsAccordion({
  specs,
}: {
  specs: SpecItem[];
}) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active && window.matchMedia("(min-width: 640px)").matches) {
        setOpen(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (specs.length === 0) return null;

  return (
    <div className="mt-8 border-y border-subtle">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between py-4 text-left text-label uppercase text-foreground transition-colors hover:text-accent"
      >
        <span>Detail &amp; Spesifikasi</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 text-muted transition-transform duration-[var(--duration-fast)] ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.5}
        />
      </button>

      {open && (
        <dl id={contentId} className="divide-y divide-white/10 border-t border-subtle">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4"
            >
              <dt className="text-label uppercase text-muted">{spec.label}</dt>
              <dd className="text-sm text-foreground sm:col-span-2">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
