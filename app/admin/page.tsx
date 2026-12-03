import Link from "next/link";
import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";
import { statusLabels } from "@/src/lib/orderStatus";

export default async function AdminDashboardPage() {
  const [
    totalProducts,
    totalOrders,
    pendingOrders,
    revenueAggregate,
    recentOrders,
    topItems,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ["pending", "paid"] } },
    }),
    prisma.order.aggregate({
      where: { status: { in: ["paid", "shipped", "completed"] } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.orderItem.groupBy({
      by: ["productId", "productName"],
      where: {
        order: { status: { not: "cancelled" } },
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const totalRevenue = revenueAggregate._sum.total ?? 0;

  const stats = [
    {
      label: "Pendapatan Terkonfirmasi",
      value: formatRupiah(totalRevenue),
      hint: "Dibayar, dikirim & selesai",
    },
    {
      label: "Perlu Diproses",
      value: String(pendingOrders),
      hint: "Menunggu bayar atau siap kirim",
    },
    {
      label: "Total Pesanan",
      value: String(totalOrders),
      hint: "Semua riwayat pesanan",
    },
    {
      label: "Total Produk",
      value: String(totalProducts),
      hint: "Produk aktif di katalog",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl text-foreground">Ringkasan</h1>
        <div className="flex gap-3">
          <Link
            href="/admin/produk/baru"
            className="border border-accent bg-accent px-5 py-2 text-xs font-medium uppercase tracking-widest text-background transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            + Produk Baru
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-white/10 bg-surface p-5">
            <p className="text-xs uppercase tracking-widest text-muted">
              {stat.label}
            </p>
            <p className="mt-3 font-serif text-2xl text-accent">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-muted/80">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-widest text-muted">
              Pesanan Terbaru
            </h2>
            <Link
              href="/admin/pesanan"
              className="text-xs text-muted underline transition-colors hover:text-foreground"
            >
              Semua Pesanan
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-4 border border-white/10 p-6 text-sm text-muted">
              Belum ada pesanan masuk.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/pesanan/${order.id}`}
                  className="flex items-center justify-between gap-4 py-4 text-sm transition-colors hover:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-foreground">
                      {order.nama}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {order.items.length} item &middot;{" "}
                      {statusLabels[order.status] ?? order.status}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-foreground">{formatRupiah(order.total)}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-widest text-muted">
              Produk Terlaris
            </h2>
            <Link
              href="/admin/produk"
              className="text-xs text-muted underline transition-colors hover:text-foreground"
            >
              Kelola Produk
            </Link>
          </div>

          {topItems.length === 0 ? (
            <p className="mt-4 border border-white/10 p-6 text-sm text-muted">
              Belum ada data penjualan.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
              {topItems.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-4 py-4 text-sm"
                >
                  <span className="truncate text-foreground">
                    {item.productName}
                  </span>
                  <span className="shrink-0 text-xs uppercase tracking-widest text-muted">
                    {item._sum.quantity ?? 0} terjual
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
