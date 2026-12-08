import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { X } from "lucide-react";
import { prisma } from "@/src/lib/prisma";
import { categories, isCategoryValue } from "@/src/lib/categories";
import { isSortValue, sortToOrderBy, type SortValue } from "@/src/lib/sort";
import ProductGrid from "@/src/components/ProductGrid";
import CategoryFilter from "@/src/components/CategoryFilter";
import SearchBar from "@/src/components/SearchBar";
import SortSelect from "@/src/components/SortSelect";
import Pagination from "@/src/components/Pagination";
import RecentlyViewedSection from "@/src/components/RecentlyViewedSection";
import Button from "@/src/components/ui/Button";

const PAGE_SIZE = 8;

type KatalogSearchParams = {
  kategori?: string | string[];
  q?: string | string[];
  sort?: string | string[];
  page?: string | string[];
};

function resolveCategoryLabel(kategori?: string | string[]) {
  const kategoriValue = Array.isArray(kategori) ? kategori[0] : kategori;
  const activeCategory =
    kategoriValue && isCategoryValue(kategoriValue) ? kategoriValue : undefined;
  return categories.find((category) => category.value === activeCategory)
    ?.label;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<KatalogSearchParams>;
}): Promise<Metadata> {
  const { kategori } = await searchParams;
  const categoryLabel = resolveCategoryLabel(kategori);

  const title = categoryLabel ? `Koleksi ${categoryLabel}` : "Koleksi";
  const description = categoryLabel
    ? `Jelajahi pilihan ${categoryLabel.toLowerCase()} KILA yang senyap namun berkesan.`
    : "Jelajahi seluruh koleksi perhiasan KILA — kalung, cincin, anting, dan gelang minimalis untuk keseharianmu.";

  return {
    title,
    description,
    openGraph: { title: `${title} | KILA`, description },
  };
}

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<KatalogSearchParams>;
}) {
  const { kategori, q, sort, page } = await searchParams;

  const kategoriValue = Array.isArray(kategori) ? kategori[0] : kategori;
  const activeCategory =
    kategoriValue && isCategoryValue(kategoriValue) ? kategoriValue : undefined;

  const queryValue = Array.isArray(q) ? q[0] : q;
  const activeQuery = queryValue?.trim() || undefined;

  const sortValue = Array.isArray(sort) ? sort[0] : sort;
  const activeSort: SortValue =
    sortValue && isSortValue(sortValue) ? sortValue : "terbaru";

  const pageValue = Array.isArray(page) ? page[0] : page;
  const currentPage = Math.max(1, Number.parseInt(pageValue ?? "1", 10) || 1);

  const where = {
    ...(activeCategory ? { category: activeCategory } : {}),
    ...(activeQuery
      ? {
          OR: [
            { name: { contains: activeQuery, mode: "insensitive" as const } },
            {
              description: {
                contains: activeQuery,
                mode: "insensitive" as const,
              },
            },
            {
              material: { contains: activeQuery, mode: "insensitive" as const },
            },
          ],
        }
      : {}),
  };

  const [totalCount, products, allProducts] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: sortToOrderBy(activeSort),
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const categoryLabel = categories.find(
    (category) => category.value === activeCategory
  )?.label;

  const hasActiveFilters = Boolean(activeCategory || activeQuery);
  const recommendedProducts = products.length === 0 ? allProducts.slice(0, 4) : [];

  const buildWithoutParam = (removeKey: "kategori" | "q") => {
    const params = new URLSearchParams();
    if (removeKey !== "kategori" && activeCategory) {
      params.set("kategori", activeCategory);
    }
    if (removeKey !== "q" && activeQuery) {
      params.set("q", activeQuery);
    }
    if (activeSort !== "terbaru") {
      params.set("sort", activeSort);
    }
    const qs = params.toString();
    return qs ? `/katalog?${qs}` : "/katalog";
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-20 pt-5 sm:px-10 sm:py-16">
      <div className="max-w-xl">
        <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
          {categoryLabel ? `Koleksi ${categoryLabel}` : "Koleksi"}
        </h1>
        <p className="mt-3 hidden text-muted sm:block">
          {categoryLabel
            ? `Jelajahi pilihan ${categoryLabel.toLowerCase()} yang senyap namun berkesan.`
            : "Setiap potong dirancang untuk melengkapi, bukan membebani — perhiasan yang senyap namun berkesan."}
        </p>
      </div>

      <Suspense fallback={null}>
        <div className="sticky top-[var(--header-h)] z-30 -mx-6 mt-4 border-b border-subtle bg-background/95 px-6 py-2.5 backdrop-blur-md sm:static sm:mx-0 sm:mt-8 sm:border-b-0 sm:bg-transparent sm:px-0 sm:py-0">
          <div className="hidden pb-6 sm:block">
            <SearchBar initialQuery={activeQuery} />
          </div>

          <div className="flex items-center gap-3">
            <CategoryFilter activeCategory={activeCategory} />
            <SortSelect activeSort={activeSort} />
          </div>
        </div>
      </Suspense>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
        <span>{totalCount} produk</span>

        {categoryLabel && (
          <Link
            href={buildWithoutParam("kategori")}
            aria-label={`Hapus filter kategori ${categoryLabel}`}
            className="inline-flex h-7 items-center gap-1.5 border border-control px-2.5 text-label uppercase text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <span>{categoryLabel}</span>
            <X aria-hidden="true" className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        )}

        {activeQuery && (
          <Link
            href={buildWithoutParam("q")}
            aria-label={`Hapus filter pencarian ${activeQuery}`}
            className="inline-flex h-7 items-center gap-1.5 border border-control px-2.5 text-label text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <span>&ldquo;{activeQuery}&rdquo;</span>
            <X aria-hidden="true" className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        )}
      </div>

      {products.length === 0 ? (
        <div className="mt-10">
          <div className="border border-subtle bg-surface p-8 text-center">
            <p className="text-muted">Belum ada produk untuk filter ini</p>
            {hasActiveFilters && (
              <Button
                href="/katalog"
                variant="secondary"
                size="md"
                className="mt-6"
              >
                Hapus filter
              </Button>
            )}
          </div>

          {recommendedProducts.length > 0 && (
            <section className="mt-16">
              <p className="eyebrow">Rekomendasi</p>
              <h2 className="mt-2 font-serif text-2xl text-foreground">
                Koleksi Pilihan
              </h2>
              <ProductGrid
                products={recommendedProducts}
                headingLevel="h3"
                skipInitialCount={4}
              />
            </section>
          )}
        </div>
      ) : (
        <>
          <ProductGrid
            products={products}
            headingLevel="h2"
            skipInitialCount={currentPage === 1 ? 6 : 0}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/katalog"
            searchParams={{
              kategori: activeCategory,
              q: activeQuery,
              sort: activeSort !== "terbaru" ? activeSort : undefined,
            }}
          />
        </>
      )}

      <RecentlyViewedSection products={allProducts} />
    </div>
  );
}
