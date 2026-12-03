"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { formatRupiah } from "@/src/lib/format";

interface SearchProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
}

export default function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;

    const timer = setTimeout(() => {
      setLoading(true);
      fetch(`/api/products/search?q=${encodeURIComponent(query.trim())}`)
        .then((res) => (res.ok ? res.json() : { products: [] }))
        .then((data: { products?: SearchProduct[] }) => {
          if (!active) return;
          setResults(data.products ?? []);
        })
        .catch(() => {
          if (!active) return;
          setResults([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    onClose();
    router.push(
      trimmed ? `/katalog?q=${encodeURIComponent(trimmed)}` : "/katalog"
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28"
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian produk"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-xl border border-white/15 bg-surface shadow-2xl"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-white/10 px-5 py-4"
            >
              <Search className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.5} />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari kalung, cincin, sterling silver..."
                aria-label="Kata kunci pencarian"
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pencarian"
                className="p-1 text-muted transition-colors hover:text-foreground"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </form>

            <div className="max-h-96 overflow-y-auto p-4">
              <p className="px-2 text-[11px] uppercase tracking-widest text-muted">
                {loading
                  ? "Mencari..."
                  : query.trim()
                    ? `Hasil untuk "${query.trim()}"`
                    : "Koleksi Pilihan"}
              </p>

              {!loading && results.length === 0 ? (
                <p className="px-2 py-8 text-center text-sm text-muted">
                  Tidak ada produk yang cocok.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-white/10">
                  {results.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={`/produk/${product.id}`}
                        onClick={onClose}
                        className="flex items-center gap-4 px-2 py-3 transition-colors hover:bg-white/[0.03]"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-white/10 bg-background">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-sm text-foreground">
                            {product.name}
                          </p>
                          <p className="text-[11px] uppercase tracking-widest text-muted">
                            {product.category}
                          </p>
                        </div>
                        <p className="shrink-0 text-xs text-accent">
                          {formatRupiah(product.price)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
