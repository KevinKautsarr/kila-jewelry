import Link from "next/link";
import Image from "next/image";
import { Gift, ShieldCheck, Sparkles } from "lucide-react";
import Hero from "@/src/components/Hero";
import ProductGrid from "@/src/components/ProductGrid";
import { prisma } from "@/src/lib/prisma";

const pillars = [
  {
    icon: Sparkles,
    title: "Sterling Silver 925",
    description:
      "Perak murni bersertifikat dengan lapisan rhodium untuk kilau tahan lama.",
  },
  {
    icon: ShieldCheck,
    title: "Bebas Nikel & Hipoalergenik",
    description:
      "Dirancang aman untuk kulit sensitif dan nyaman dipakai setiap hari.",
  },
  {
    icon: Gift,
    title: "Kemasan Eksklusif KILA",
    description:
      "Setiap pesanan hadir dengan kotak penyimpanan beludru dan kain pemoles.",
  },
];

const categoryShowcases = [
  {
    label: "Kalung",
    subtitle: "Liontin halus & rantai presisi",
    href: "/katalog?kategori=kalung",
    image: "/products/kalung-1.png",
  },
  {
    label: "Cincin",
    subtitle: "Siluet asimetris & satin band",
    href: "/katalog?kategori=cincin",
    image: "/products/cincin-1.png",
  },
  {
    label: "Anting",
    subtitle: "Stud ringan & drop elegan",
    href: "/katalog?kategori=anting",
    image: "/products/anting-1.png",
  },
  {
    label: "Gelang",
    subtitle: "Rantai minimalis & open cuff",
    href: "/katalog?kategori=gelang",
    image: "/products/gelang-1.png",
  },
];

export default async function Home() {
  const featuredProducts = await prisma.product.findMany({
    orderBy: { createdAt: "asc" },
    take: 4,
  });

  return (
    <>
      <Hero />

      <section className="border-y border-white/10 bg-surface/60">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-white/10 px-6 sm:px-10 md:grid-cols-3 md:divide-x md:divide-y-0">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col gap-3 py-10 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <Icon className="h-5 w-5 text-accent" strokeWidth={1.5} />
                <h2 className="font-serif text-lg text-foreground">
                  {pillar.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-widest text-accent">
            Eksplorasi Kategori
          </p>
          <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Kurasi Perhiasan
          </h2>
          <p className="mt-4 text-muted">
            Pilih kategori sesuai gaya keseharianmu — dari detail halus hingga
            statement piece.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categoryShowcases.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative aspect-[4/5] overflow-hidden border border-white/10 bg-surface transition-colors duration-300 hover:border-accent/60"
            >
              <Image
                src={item.image}
                alt={item.label}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-[11px] uppercase tracking-widest text-accent">
                  Koleksi
                </p>
                <h3 className="mt-1 font-serif text-2xl text-foreground">
                  {item.label}
                </h3>
                <p className="mt-1 text-xs text-muted">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl border-t border-white/10 px-6 py-24 sm:px-10">
        <div className="max-w-xl">
          <p className="text-xs uppercase tracking-widest text-accent">
            Pilihan Editor
          </p>
          <h2 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            Koleksi Unggulan
          </h2>
          <p className="mt-4 text-muted">
            Pilihan favorit dari seluruh koleksi kami — dirancang untuk
            menemani harimu dengan kilau yang senyap.
          </p>
        </div>

        <ProductGrid products={featuredProducts} />

        <div className="mt-16 flex justify-center">
          <Link
            href="/katalog"
            className="inline-flex items-center border border-accent bg-accent px-8 py-3 text-sm font-medium tracking-wide text-background transition-colors duration-300 hover:border-accent-hover hover:bg-accent-hover"
          >
            Lihat Semua Koleksi
          </Link>
        </div>
      </section>
    </>
  );
}
