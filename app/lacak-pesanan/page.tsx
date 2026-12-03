import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";
import { statusLabels } from "@/src/lib/orderStatus";
import CopyButton from "@/src/components/CopyButton";

export const metadata: Metadata = {
  title: "Lacak Pesanan",
  description:
    "Lacak status pesanan dan nomor resi pengiriman KILA menggunakan nomor pesanan dan email.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; email?: string }>;
}) {
  const { id, email } = await searchParams;
  const orderId = id?.trim() ?? "";
  const orderEmail = email?.trim() ?? "";
  const hasQuery = Boolean(orderId || orderEmail);

  const order =
    orderId && orderEmail
      ? await prisma.order.findFirst({
          where: {
            id: orderId,
            email: { equals: orderEmail, mode: "insensitive" },
          },
          include: { items: true },
        })
      : null;

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-24 sm:px-10">
      <p className="text-xs uppercase tracking-widest text-accent">
        Layanan Pelanggan
      </p>
      <h1 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">
        Lacak Pesanan
      </h1>
      <p className="mt-4 text-muted">
        Masukkan nomor pesanan dan email yang kamu gunakan saat checkout untuk
        melihat status dan nomor resi pengiriman.
      </p>

      <form
        action="/lacak-pesanan"
        method="get"
        className="mt-10 space-y-5 border border-white/10 bg-surface p-6 sm:p-8"
      >
        <div>
          <label
            htmlFor="id"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Nomor Pesanan
          </label>
          <input
            id="id"
            name="id"
            type="text"
            required
            defaultValue={orderId}
            placeholder="mis. cm..."
            className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            defaultValue={orderEmail}
            placeholder="nama@email.com"
            className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black"
        >
          Lacak Pesanan
        </button>
      </form>

      {hasQuery && !order && (
        <div className="mt-10 border border-white/10 p-6 text-sm text-muted">
          Pesanan tidak ditemukan. Pastikan nomor pesanan dan email sesuai
          dengan data saat checkout.
        </div>
      )}

      {order && (
        <div className="mt-10 border border-white/10 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted">
                Nomor Pesanan
              </p>
              <p className="mt-1 font-serif text-foreground">{order.id}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-muted">
                Status
              </p>
              <p className="mt-1 text-sm text-foreground">
                {statusLabels[order.status] ?? order.status}
              </p>
            </div>
          </div>

          {order.trackingNumber && (
            <div className="mt-6 border-t border-white/10 pt-5 text-sm">
              <p className="text-xs uppercase tracking-widest text-muted">
                Pengiriman
              </p>
              <p className="mt-2 flex items-center gap-2 text-foreground">
                {order.courier ?? "Kurir"} &mdash;{" "}
                <span className="font-mono text-xs">{order.trackingNumber}</span>
                <CopyButton value={order.trackingNumber} label="Nomor resi" />
              </p>
            </div>
          )}

          <ul className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4"
              >
                <span className="text-muted">
                  {item.productName} &times; {item.quantity}
                </span>
                <span className="text-foreground">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5 text-sm">
            <span className="text-muted">Total</span>
            <span className="font-serif text-lg text-foreground">
              {formatRupiah(order.total)}
            </span>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5 text-xs text-muted">
            Dikirim ke: {order.alamat}, {order.kota}, {order.provinsi}{" "}
            {order.kodePos}
          </div>

          <Link
            href={`/pesanan/${order.id}`}
            className="mt-6 inline-block text-sm text-muted underline transition-colors hover:text-foreground"
          >
            Buka Halaman Konfirmasi
          </Link>
        </div>
      )}
    </div>
  );
}
