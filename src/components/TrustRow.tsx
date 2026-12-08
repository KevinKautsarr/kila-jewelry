import Link from "next/link";
import { MessageCircle, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/src/lib/shipping";
import { RETURN_DAYS } from "@/src/lib/policy";
import { formatRupiah } from "@/src/lib/format";

export default function TrustRow({ productName }: { productName: string }) {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Halo KILA, saya tertarik dengan ${productName}`
      )}`
    : null;

  return (
    <ul className="mt-6 space-y-3 border-t border-subtle pt-6 text-sm text-muted">
      <li className="flex items-start gap-3">
        <Truck
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
          strokeWidth={1.5}
        />
        <span>
          Gratis ongkir di atas {formatRupiah(FREE_SHIPPING_THRESHOLD)} &middot;
          Reguler 2–4 hari kerja
        </span>
      </li>

      <li className="flex items-start gap-3">
        <RotateCcw
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
          strokeWidth={1.5}
        />
        <Link
          href="/pengembalian"
          className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-accent"
        >
          Retur {RETURN_DAYS} hari
        </Link>
      </li>

      <li className="flex items-start gap-3">
        <ShieldCheck
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
          strokeWidth={1.5}
        />
        <span>Sterling silver 925 bersertifikat</span>
      </li>

      {whatsappUrl && (
        <li className="flex items-start gap-3">
          <MessageCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
            strokeWidth={1.5}
          />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-accent"
          >
            Tanya via WhatsApp
          </a>
        </li>
      )}
    </ul>
  );
}
