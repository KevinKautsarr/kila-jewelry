export default function KatalogLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
      <div className="max-w-xl space-y-4">
        <div className="h-10 w-48 animate-pulse bg-white/10" />
        <div className="h-4 w-full max-w-md animate-pulse bg-white/5" />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-4">
            <div className="aspect-product w-full animate-pulse bg-white/10" />
            <div className="space-y-2">
              <div className="h-3 w-16 animate-pulse bg-white/5" />
              <div className="h-5 w-32 animate-pulse bg-white/10" />
              <div className="h-4 w-24 animate-pulse bg-white/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
