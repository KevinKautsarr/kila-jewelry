import Link from "next/link";
import { categories } from "@/src/lib/categories";
import Wordmark from "@/src/components/Wordmark";

const paymentBadges = [
  "QRIS",
  "VA BCA/Mandiri/BNI/BRI",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
];

const shippingBadges = ["JNE", "J&T", "SiCepat"];

const socialLinks = [
  { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() },
  { label: "TikTok", href: process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() },
  { label: "Pinterest", href: process.env.NEXT_PUBLIC_PINTEREST_URL?.trim() },
].filter((item): item is { label: string; href: string } => Boolean(item.href));

const footerColumns = [
  {
    title: "Belanja",
    links: categories.map((category) => ({
      label: category.label,
      href: `/katalog?kategori=${category.value}`,
      external: false,
    })),
  },
  {
    title: "Bantuan",
    links: [
      { label: "Lacak Pesanan", href: "/lacak-pesanan", external: false },
      { label: "FAQ", href: "/faq", external: false },
      { label: "Pengiriman", href: "/pengiriman", external: false },
      { label: "Pengembalian", href: "/pengembalian", external: false },
      { label: "Kontak", href: "/kontak", external: false },
    ],
  },
  {
    title: "Informasi",
    links: [
      { label: "Tentang KILA", href: "/tentang", external: false },
      { label: "Kebijakan Privasi", href: "/privasi", external: false },
      { label: "Syarat & Ketentuan", href: "/syarat-ketentuan", external: false },
    ],
  },
  ...(socialLinks.length > 0
    ? [
        {
          title: "Sosmed",
          links: socialLinks.map((item) => ({
            label: item.label,
            href: item.href,
            external: true,
          })),
        },
      ]
    : []),
];

export default function Footer() {
  return (
    <footer className="border-t border-subtle bg-surface/50">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="inline-block">
              <Wordmark className="h-7" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Perhiasan yang dirancang untuk bertahan lebih lama dari tren —
              sederhana, senyap, dan abadi.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:gap-12">
            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-medium text-foreground">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-muted transition-colors hover:text-accent"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-sm text-muted transition-colors hover:text-accent"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-subtle pt-10 md:grid-cols-2">
          <div>
            <p className="text-label uppercase text-muted">Metode pembayaran</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {paymentBadges.map((badge) => (
                <span
                  key={badge}
                  className="border border-subtle px-2.5 py-1 text-label text-muted"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-label uppercase text-muted">Pengiriman</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {shippingBadges.map((badge) => (
                <span
                  key={badge}
                  className="border border-subtle px-2.5 py-1 text-label text-muted"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-subtle pt-8 text-center text-xs text-muted">
          &copy; {new Date().getFullYear()} KILA. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
