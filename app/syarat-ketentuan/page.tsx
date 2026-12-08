import type { Metadata } from "next";
import PageHeader from "@/src/components/PageHeader";
import { RETURN_DAYS } from "@/src/lib/policy";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Ketentuan penggunaan layanan, pemesanan, pengiriman, dan pengembalian di KILA.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-24 sm:px-10">
      <PageHeader
        title="Syarat & Ketentuan"
        subtitle="Ketentuan umum yang berlaku saat kamu berbelanja di KILA."
      />

      <div className="mt-14 space-y-10 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-serif text-xl text-foreground">
            Pemesanan &amp; Ketersediaan Stok
          </h2>
          <p className="mt-3">
            Seluruh harga ditampilkan dalam Rupiah (IDR). Pesanan diproses
            berdasarkan ketersediaan stok pada saat transaksi dikonfirmasi oleh
            sistem kami.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl text-foreground">
            Pengiriman &amp; Pengembalian
          </h2>
          <p className="mt-3">
            Estimasi pengiriman bergantung pada layanan kurir yang dipilih saat
            checkout. Pengajuan pengembalian berlaku dalam waktu {RETURN_DAYS}{" "}
            hari sejak pesanan diterima sesuai Kebijakan Pengembalian kami.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl text-foreground">
            Status Portofolio
          </h2>
          <p className="mt-3">
            Situs ini merupakan proyek portofolio e-commerce; alur pembayaran
            yang tersedia saat ini bersifat simulasi dan tidak memproses
            transaksi keuangan nyata.
          </p>
        </section>
      </div>
    </div>
  );
}
