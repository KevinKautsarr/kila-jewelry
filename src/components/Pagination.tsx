import Link from "next/link";
import { buttonClassName } from "@/src/components/ui/Button";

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
    <nav aria-label="Navigasi halaman" className="mt-12 border-t border-subtle pt-6">
      <div className="flex flex-col items-center gap-3 sm:hidden">
        <span className="text-label uppercase text-muted">
          Halaman {currentPage} dari {totalPages}
        </span>
        <div className="flex w-full gap-3">
          {prevPage && (
            <Link
              href={buildHref(prevPage)}
              scroll={false}
              className={buttonClassName({
                variant: "secondary",
                size: "md",
                className: "flex-1",
              })}
            >
              &larr; Sebelumnya
            </Link>
          )}
          {nextPage && (
            <Link
              href={buildHref(nextPage)}
              scroll={false}
              className={buttonClassName({
                variant: "secondary",
                size: "md",
                className: "flex-1",
              })}
            >
              Muat lebih banyak
            </Link>
          )}
        </div>
      </div>

      <div className="hidden items-center justify-between text-label uppercase sm:flex">
        {prevPage ? (
          <Link
            href={buildHref(prevPage)}
            className="border border-control px-4 py-2 text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            &larr; Sebelumnya
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="border border-subtle px-4 py-2 text-subtle"
          >
            &larr; Sebelumnya
          </span>
        )}

        <span className="text-muted">
          Halaman {currentPage} dari {totalPages}
        </span>

        {nextPage ? (
          <Link
            href={buildHref(nextPage)}
            className="border border-control px-4 py-2 text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            Berikutnya &rarr;
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="border border-subtle px-4 py-2 text-subtle"
          >
            Berikutnya &rarr;
          </span>
        )}
      </div>
    </nav>
  );
}
