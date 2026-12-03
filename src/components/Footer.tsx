import Link from "next/link";
import { categories } from "@/src/lib/categories";
import Wordmark from "@/src/components/Wordmark";

const footerColumns = [
  {
    title: "Belanja",
    links: categories.map((category) => ({
      label: category.label,
      href: `/katalog?kategori=${category.value}`,
    })),
  },
  {
    title: "Bantuan",
    links: [
      { label: "Lacak Pesanan", href: "/lacak-pesanan" },
      { label: "FAQ", href: "/faq" },
      { label: "Pengiriman", href: "/pengiriman" },
      { label: "Pengembalian", href: "/pengembalian" },
      { label: "Kontak", href: "/kontak" },
    ],
  },
  {
    title: "Sosmed",
    links: ["Instagram", "TikTok", "Pinterest"].map((label) => ({
      label,
      href: "#",
    })),
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-surface/50">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <div className="flex flex-col gap-12 sm:flex-row sm:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="inline-block">
              <Wordmark className="h-7" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Perhiasan yang dirancang untuk bertahan lebih lama dari tren —
              sederhana, senyap, dan abadi.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 sm:gap-16">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-medium text-foreground">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted transition-colors hover:text-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 border-t border-white/10 pt-8 text-center text-xs text-muted">
          &copy; {new Date().getFullYear()} KILA. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
