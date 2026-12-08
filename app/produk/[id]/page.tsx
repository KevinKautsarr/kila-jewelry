import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";
import { categories } from "@/src/lib/categories";
import AddToCartButton from "@/src/components/AddToCartButton";
import ProductGallery from "@/src/components/ProductGallery";
import ProductCard from "@/src/components/ProductCard";
import TrustRow from "@/src/components/TrustRow";
import ProductSpecsAccordion from "@/src/components/ProductSpecsAccordion";
import RecentlyViewedTracker from "@/src/components/RecentlyViewedTracker";
import RecentlyViewedSection from "@/src/components/RecentlyViewedSection";

export async function generateStaticParams() {
  const products = await prisma.product.findMany({ select: { id: true } });
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    return {};
  }

  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.description,
      images: [product.image],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    notFound();
  }

  const [sameCategory, allProducts] = await Promise.all([
    prisma.product.findMany({
      where: { category: product.category, NOT: { id: product.id } },
      take: 3,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const remainingNeeded = 3 - sameCategory.length;
  const fallbackProducts =
    remainingNeeded > 0
      ? allProducts
          .filter(
            (p) =>
              p.id !== product.id &&
              !sameCategory.some((existing) => existing.id === p.id)
          )
          .slice(0, remainingNeeded)
      : [];

  const relatedProducts = [...sameCategory, ...fallbackProducts];
  const galleryImages = [product.image, ...(product.images ?? [])];
  const categoryLabel =
    categories.find((c) => c.value === product.category)?.label ??
    product.category;

  const specs = [
    { label: "Material", value: product.material },
    { label: "Dimensi", value: product.dimensions },
    { label: "Berat", value: product.weight },
    {
      label: "Perawatan",
      value:
        "Simpan di kotak kering, hindari parfum & bahan kimia langsung, bersihkan dengan kain microfiber lembut.",
    },
  ].filter((spec): spec is { label: string; value: string } => Boolean(spec.value));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: `https://kilajewelry.vercel.app${product.image}`,
    description: product.description,
    category: product.category,
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `https://kilajewelry.vercel.app/produk/${product.id}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
      <RecentlyViewedTracker productId={product.id} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted"
      >
        <Link href="/" className="transition-colors hover:text-accent">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/katalog" className="transition-colors hover:text-accent">
          Koleksi
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/katalog?kategori=${product.category}`}
          className="transition-colors hover:text-accent"
        >
          {categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-foreground">
          {product.name}
        </span>
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={galleryImages} productName={product.name} />

        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-widest text-accent">
            {categoryLabel}
          </p>
          <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-4 text-lg text-foreground">
            {formatRupiah(product.price)}
          </p>
          <p className="mt-2 text-xs uppercase tracking-widest text-muted">
            {product.stock <= 0
              ? "Stok habis"
              : product.stock <= 3
                ? `Tersisa ${product.stock} unit`
                : `Tersedia (${product.stock} unit)`}
          </p>
          <p className="mt-6 max-w-md text-muted">{product.description}</p>

          <AddToCartButton product={product} />

          <TrustRow productName={product.name} />

          <ProductSpecsAccordion specs={specs} />
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-24 border-t border-subtle pt-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-accent">
                Kurasi Serupa
              </p>
              <h2 className="mt-2 font-serif text-2xl text-foreground sm:text-3xl">
                Mungkin Kamu Suka
              </h2>
            </div>
            <Link
              href="/katalog"
              className="text-sm text-muted underline transition-colors hover:text-foreground"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}
      <RecentlyViewedSection products={allProducts} excludeId={product.id} />
    </div>
  );
}
