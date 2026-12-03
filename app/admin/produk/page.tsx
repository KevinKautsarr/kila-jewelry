import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";
import { categories, isCategoryValue } from "@/src/lib/categories";
import DeleteProductButton from "@/src/components/admin/DeleteProductButton";
import Pagination from "@/src/components/Pagination";

const PAGE_SIZE = 10;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; page?: string }>;
}) {
  const { kategori, q, page } = await searchParams;
  const activeCategory =
    kategori && isCategoryValue(kategori) ? kategori : "";
  const query = q?.trim() ?? "";
  const currentPage = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);

  const where = {
    ...(activeCategory ? { category: activeCategory } : {}),
    ...(query
      ? {
          OR: [
            { id: { contains: query, mode: "insensitive" as const } },
            { name: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [totalCount, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const buildFilterHref = (nextCategory: string) => {
    const params = new URLSearchParams();
    if (nextCategory) params.set("kategori", nextCategory);
    if (query) params.set("q", query);
    const qs = params.toString();
    return qs ? `/admin/produk?${qs}` : "/admin/produk";
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl text-foreground">Produk</h1>
        <div className="flex flex-wrap items-center gap-3">
          <form action="/admin/produk" method="get" className="flex gap-2">
            {activeCategory && (
              <input type="hidden" name="kategori" value={activeCategory} />
            )}
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Cari nama atau ID..."
              aria-label="Cari produk"
              className="w-48 border border-white/15 bg-transparent px-3 py-2 text-xs text-foreground outline-none transition-colors focus:border-white/40 sm:w-56"
            />
            <button
              type="submit"
              className="border border-white/25 px-4 py-2 text-xs uppercase tracking-widest text-foreground transition-colors hover:bg-white hover:text-black"
            >
              Cari
            </button>
          </form>

          <Link
            href="/admin/produk/baru"
            className="inline-flex items-center border border-white/30 px-5 py-2 text-xs uppercase tracking-widest text-foreground transition-colors duration-300 hover:bg-white hover:text-black"
          >
            + Tambah Produk
          </Link>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href={buildFilterHref("")}
          className={`border px-3.5 py-1.5 text-xs transition-colors ${
            activeCategory === ""
              ? "border-accent bg-accent font-medium text-background"
              : "border-white/15 text-muted hover:border-accent/60 hover:text-foreground"
          }`}
        >
          Semua
        </Link>
        {categories.map((category) => {
          const isActive = activeCategory === category.value;
          return (
            <Link
              key={category.value}
              href={buildFilterHref(category.value)}
              className={`border px-3.5 py-1.5 text-xs transition-colors ${
                isActive
                  ? "border-accent bg-accent font-medium text-background"
                  : "border-white/15 text-muted hover:border-accent/60 hover:text-foreground"
              }`}
            >
              {category.label}
            </Link>
          );
        })}
      </div>

      {products.length === 0 ? (
        <p className="mt-10 border border-white/10 p-8 text-center text-sm text-muted">
          Tidak ada produk yang sesuai dengan filter.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-widest text-muted">
                <th className="py-3 pr-4 font-normal">Produk</th>
                <th className="py-3 pr-4 font-normal">Kategori</th>
                <th className="py-3 pr-4 font-normal">Harga</th>
                <th className="py-3 pr-4 font-normal">Stok</th>
                <th className="py-3 pr-4 font-normal" />
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-white/10">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-white/10">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-foreground">{product.name}</p>
                        <p className="text-xs text-muted">{product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-muted">{product.category}</td>
                  <td className="py-4 pr-4 text-foreground">
                    {formatRupiah(product.price)}
                  </td>
                  <td className="py-4 pr-4">
                    <span
                      className={`text-xs uppercase tracking-widest ${
                        product.stock <= 0
                          ? "text-red-400"
                          : product.stock <= 3
                            ? "text-amber-300"
                            : "text-muted"
                      }`}
                    >
                      {product.stock <= 0 ? "Habis (0)" : `${product.stock} unit`}
                    </span>
                  </td>
                  <td className="py-4 pr-4">
                    <div className="flex items-center justify-end gap-5">
                      <Link
                        href={`/admin/produk/${product.id}/edit`}
                        aria-label={`Edit produk ${product.name}`}
                        className="text-sm text-muted transition-colors hover:text-foreground"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton
                        productId={product.id}
                        productName={product.name}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/admin/produk"
            searchParams={{
              kategori: activeCategory || undefined,
              q: query || undefined,
            }}
          />
        </div>
      )}
    </div>
  );
}
