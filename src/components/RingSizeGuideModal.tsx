"use client";

import { useEffect, useState } from "react";
import { Ruler, X } from "lucide-react";

const ringSizes = [
  { size: "5", diameter: "15.7 mm", circumference: "49.3 mm" },
  { size: "6", diameter: "16.5 mm", circumference: "51.9 mm" },
  { size: "7", diameter: "17.3 mm", circumference: "54.4 mm" },
  { size: "8", diameter: "18.1 mm", circumference: "57.0 mm" },
  { size: "9", diameter: "18.9 mm", circumference: "59.5 mm" },
];

export default function RingSizeGuideModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent underline underline-offset-4 transition-colors hover:text-accent-hover"
      >
        <Ruler className="h-3.5 w-3.5" strokeWidth={1.5} />
        Panduan Ukuran Cincin
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Ukuran Cincin"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md border border-white/15 bg-surface p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-accent">
                  Size Guide
                </p>
                <h2 className="mt-1 font-serif text-2xl text-foreground">
                  Panduan Ukuran Cincin
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup panduan ukuran"
                className="p-1 text-muted transition-colors hover:text-foreground"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted">
              Lilitkan pita kertas di pangkal jari, tandai pertemuan ujungnya,
              lalu ukur panjangnya dengan penggaris (lingkar jari).
            </p>

            <table className="mt-6 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-widest text-muted">
                  <th className="py-2 font-normal">Ukuran (US)</th>
                  <th className="py-2 font-normal">Diameter Dalam</th>
                  <th className="py-2 font-normal">Lingkar Jari</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {ringSizes.map((row) => (
                  <tr key={row.size}>
                    <td className="py-2.5 font-serif text-foreground">
                      {row.size}
                    </td>
                    <td className="py-2.5 text-muted">{row.diameter}</td>
                    <td className="py-2.5 text-muted">{row.circumference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
