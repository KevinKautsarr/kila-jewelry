import type { Metadata } from "next";
import PageHeader from "@/src/components/PageHeader";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Bagaimana KILA mengumpulkan, menggunakan, dan melindungi data pribadimu.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-24 sm:px-10">
      <PageHeader
        title="Kebijakan Privasi"
        subtitle="Privasi dan keamanan datamu adalah prioritas kami."
      />

      <div className="mt-14 space-y-10 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-serif text-xl text-foreground">
            Data yang Kami Kumpulkan
          </h2>
          <p className="mt-3">
            Saat kamu melakukan pemesanan atau membuat akun di KILA, kami
            menyimpan nama, email, nomor telepon, dan alamat pengiriman untuk
            memproses pesanan serta mengirimkan pembaruan status pengiriman.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl text-foreground">
            Penggunaan &amp; Penyimpanan Data
          </h2>
          <p className="mt-3">
            Informasi yang kamu berikan hanya digunakan untuk keperluan transaksi,
            layanan pelanggan, dan peningkatan kualitas situs. Kami tidak pernah
            menjual atau membagikan data pribadimu ke pihak ketiga di luar
            kebutuhan pengiriman pesanan.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl text-foreground">
            Hak Pengguna
          </h2>
          <p className="mt-3">
            Kamu dapat memperbarui data profil dan alamat tersimpan kapan saja
            melalui halaman Akun Saya, atau menghubungi tim kami melalui halaman
            Kontak untuk penghapusan data.
          </p>
        </section>
      </div>
    </div>
  );
}
