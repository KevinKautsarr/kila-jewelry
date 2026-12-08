"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { formatRupiah } from "@/src/lib/format";
import Dialog from "@/src/components/ui/Dialog";
import IconButton from "@/src/components/ui/IconButton";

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
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);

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

  const trimmedQuery = query.trim();
  const statusText = loading
    ? "Mencari..."
    : trimmedQuery
      ? results.length === 0
        ? "Tidak ada produk yang cocok"
        : `${results.length} hasil untuk '${trimmedQuery}'`
      : "Koleksi Pilihan";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Pencarian produk"
      hideHeader
      side="center"
      initialFocusRef={inputRef}
      className="mt-16 max-w-xl self-start shadow-2xl sm:mt-24"
    >
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 border-b border-subtle px-5 py-3"
      >
        <Search className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.5} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari kalung, cincin, sterling silver..."
          aria-label="Kata kunci pencarian"
          className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
        />
        <IconButton
          label="Tutup pencarian"
          onClick={onClose}
          className="-mr-2 text-muted"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </IconButton>
      </form>

      <div className="max-h-96 overflow-y-auto p-4">
        <p
          aria-live="polite"
          className="px-2 text-label uppercase text-muted"
        >
          {statusText}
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
                  className="flex items-center gap-4 px-2 py-3 transition-colors hover:bg-surface-2"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-subtle bg-background">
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
                    <p className="text-label uppercase text-muted">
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
    </Dialog>
  );
}
