"use client";

import { useState } from "react";
import { Ruler } from "lucide-react";
import Dialog from "@/src/components/ui/Dialog";

const ringSizes = [
  { size: "5", diameter: "15.7 mm", circumference: "49.3 mm" },
  { size: "6", diameter: "16.5 mm", circumference: "51.9 mm" },
  { size: "7", diameter: "17.3 mm", circumference: "54.4 mm" },
  { size: "8", diameter: "18.1 mm", circumference: "57.0 mm" },
  { size: "9", diameter: "18.9 mm", circumference: "59.5 mm" },
];

export default function RingSizeGuideModal({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${
          compact ? "" : "mt-4 "
        }inline-flex items-center gap-1.5 text-label uppercase text-accent underline underline-offset-4 transition-colors hover:text-accent-hover`}
      >
        <Ruler aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
        Panduan ukuran
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Panduan Ukuran Cincin"
        side="center"
        className="max-w-md"
      >
        <div className="p-6 sm:p-8">
          <p className="eyebrow">Size Guide</p>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Lilitkan pita kertas di pangkal jari, tandai pertemuan ujungnya, lalu
            ukur panjangnya dengan penggaris (lingkar jari).
          </p>

          <table className="mt-6 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle text-xs uppercase tracking-widest text-muted">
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
      </Dialog>
    </>
  );
}
