import type { Metadata } from "next";
import { prisma } from "@/src/lib/prisma";
import WishlistGrid from "@/src/components/WishlistGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Daftar perhiasan KILA favorit yang kamu simpan.",
};

export default async function WishlistPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:px-10">
      <p className="text-xs uppercase tracking-widest text-accent">
        Kurasi Pribadi
      </p>
      <h1 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">
        Wishlist
      </h1>
      <p className="mt-4 max-w-md text-muted">
        Perhiasan pilihanmu yang tersimpan untuk dilihat kembali kapan saja.
      </p>

      <WishlistGrid products={products} />
    </div>
  );
}
