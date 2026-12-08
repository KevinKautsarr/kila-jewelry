"use client";

import Button from "@/src/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-32 text-center">
      <p className="eyebrow">Terjadi Kesalahan</p>
      <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
        Halaman gagal dimuat
      </h1>
      <p className="mt-4 max-w-sm text-sm text-muted">
        Maaf, terjadi gangguan sementara saat memproses permintaanmu.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Button type="button" onClick={reset} variant="primary" size="lg">
          Coba Lagi
        </Button>
        <Button href="/" variant="secondary" size="lg">
          Kembali ke Beranda
        </Button>
      </div>
    </div>
  );
}
