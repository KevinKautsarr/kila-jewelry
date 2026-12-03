import Link from "next/link";
import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";
import {
  isOrderStatusValue,
  orderStatuses,
  statusLabels,
} from "@/src/lib/orderStatus";
import Pagination from "@/src/components/Pagination";

const PAGE_SIZE = 10;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const { status, q, page } = await searchParams;
  const activeStatus = status && isOrderStatusValue(status) ? status : "";
  const query = q?.trim() ?? "";
  const currentPage = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);

  const where = {
    ...(activeStatus ? { status: activeStatus } : {}),
    ...(query
      ? {
          OR: [
            { id: { contains: query, mode: "insensitive" as const } },
            { nama: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
            {
              trackingNumber: {
                contains: query,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [totalCount, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { items: true },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const buildFilterHref = (nextStatus: string) => {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (query) params.set("q", query);
    const qs = params.toString();
    return qs ? `/admin/pesanan?${qs}` : "/admin/pesanan";
  };

  const exportParams = new URLSearchParams();
  if (activeStatus) exportParams.set("status", activeStatus);
  if (query) exportParams.set("q", query);
  const exportHref = exportParams.toString()
    ? `/api/admin/orders/export?${exportParams.toString()}`
    : "/api/admin/orders/export";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl text-foreground">Pesanan</h1>

        <div className="flex flex-wrap items-center gap-3">
          <form action="/admin/pesanan" method="get" className="flex gap-2">
            {activeStatus && (
              <input type="hidden" name="status" value={activeStatus} />
            )}
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Cari nama, email, ID, resi..."
              aria-label="Cari pesanan"
              className="w-56 border border-white/15 bg-transparent px-3 py-2 text-xs text-foreground outline-none transition-colors focus:border-white/40 sm:w-64"
            />
            <button
              type="submit"
              className="border border-white/25 px-4 py-2 text-xs uppercase tracking-widest text-foreground transition-colors hover:bg-white hover:text-black"
            >
              Cari
            </button>
          </form>

          <a
            href={exportHref}
            className="border border-white/25 px-4 py-2 text-xs uppercase tracking-widest text-foreground transition-colors hover:bg-white hover:text-black"
          >
            Unduh CSV
          </a>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href={buildFilterHref("")}
          className={`border px-3.5 py-1.5 text-xs transition-colors ${
            activeStatus === ""
              ? "border-accent bg-accent font-medium text-background"
              : "border-white/15 text-muted hover:border-accent/60 hover:text-foreground"
          }`}
        >
          Semua
        </Link>
        {orderStatuses.map((option) => {
          const isActive = activeStatus === option.value;
          return (
            <Link
              key={option.value}
              href={buildFilterHref(option.value)}
              className={`border px-3.5 py-1.5 text-xs transition-colors ${
                isActive
                  ? "border-accent bg-accent font-medium text-background"
                  : "border-white/15 text-muted hover:border-accent/60 hover:text-foreground"
              }`}
            >
              {option.label}
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <p className="mt-10 border border-white/10 p-8 text-center text-sm text-muted">
          Tidak ada pesanan yang sesuai dengan filter.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-widest text-muted">
                <th className="py-3 pr-4 font-normal">Nomor</th>
                <th className="py-3 pr-4 font-normal">Pemesan</th>
                <th className="py-3 pr-4 font-normal">Tanggal</th>
                <th className="py-3 pr-4 font-normal">Total</th>
                <th className="py-3 pr-4 font-normal">Status</th>
                <th className="py-3 pr-4 font-normal">Resi</th>
                <th className="py-3 pr-4 font-normal" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-white/10">
                  <td className="py-4 pr-4 font-serif text-foreground">
                    {order.id.slice(0, 10)}…
                  </td>
                  <td className="py-4 pr-4 text-muted">
                    {order.nama}
                    {!order.userId && (
                      <span className="ml-2 text-xs uppercase tracking-widest text-muted/60">
                        Tamu
                      </span>
                    )}
                  </td>
                  <td className="py-4 pr-4 text-muted">
                    {new Date(order.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="py-4 pr-4 text-foreground">
                    {formatRupiah(order.total)}
                  </td>
                  <td className="py-4 pr-4 text-muted">
                    {statusLabels[order.status] ?? order.status}
                  </td>
                  <td className="py-4 pr-4 text-xs text-muted">
                    {order.trackingNumber ? (
                      <span className="font-mono text-foreground">
                        {order.trackingNumber}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="py-4 pr-4 text-right">
                    <Link
                      href={`/admin/pesanan/${order.id}`}
                      aria-label={`Detail pesanan ${order.nama}`}
                      className="text-sm text-muted underline transition-colors hover:text-foreground"
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            basePath="/admin/pesanan"
            searchParams={{
              status: activeStatus || undefined,
              q: query || undefined,
            }}
          />
        </div>
      )}
    </div>
  );
}
