import Button from "@/src/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-32 text-center">
      <h1 className="font-serif text-4xl text-foreground sm:text-5xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-4 max-w-sm text-muted">
        Halaman yang kamu cari mungkin telah dipindahkan atau tidak pernah
        ada.
      </p>

      <Button href="/" variant="secondary" size="lg" className="mt-10">
        Kembali ke Beranda
      </Button>
    </div>
  );
}
