import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}

export default function Pagination({
  currentPage,
  totalPages,
  basePath,
  searchParams = {},
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value) params.set(key, value);
    }
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const prevPage = currentPage > 1 ? currentPage - 1 : null;
  const nextPage = currentPage < totalPages ? currentPage + 1 : null;

  return (
    <nav
      aria-label="Navigasi halaman"
      className="mt-12 flex items-center justify-between border-t border-white/10 pt-6 text-xs uppercase tracking-widest"
    >
      {prevPage ? (
        <Link
          href={buildHref(prevPage)}
          className="border border-white/20 px-4 py-2 text-foreground transition-colors hover:border-white/40"
        >
          &larr; Sebelumnya
        </Link>
      ) : (
        <span className="border border-white/10 px-4 py-2 text-muted/40">
          &larr; Sebelumnya
        </span>
      )}

      <span className="text-muted">
        Halaman {currentPage} dari {totalPages}
      </span>

      {nextPage ? (
        <Link
          href={buildHref(nextPage)}
          className="border border-white/20 px-4 py-2 text-foreground transition-colors hover:border-white/40"
        >
          Berikutnya &rarr;
        </Link>
      ) : (
        <span className="border border-white/10 px-4 py-2 text-muted/40">
          Berikutnya &rarr;
        </span>
      )}
    </nav>
  );
}
