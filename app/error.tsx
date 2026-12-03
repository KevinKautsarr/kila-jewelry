"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-32 text-center">
      <p className="text-xs uppercase tracking-widest text-muted">
        Terjadi Kesalahan
      </p>
      <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
        Halaman gagal dimuat
      </h1>
      <p className="mt-4 max-w-sm text-sm text-muted">
        Maaf, terjadi gangguan sementara saat memproses permintaanmu.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black"
        >
          Coba Lagi
        </button>
        <Link
          href="/"
          className="inline-flex items-center border border-white/15 px-8 py-3 text-sm tracking-wide text-muted transition-colors hover:text-foreground"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
