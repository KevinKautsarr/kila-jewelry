export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
      <div className="h-4 w-36 animate-pulse bg-white/10" />

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-product w-full animate-pulse bg-white/10" />
        <div className="flex flex-col justify-center space-y-4">
          <div className="h-3 w-20 animate-pulse bg-white/5" />
          <div className="h-10 w-64 animate-pulse bg-white/10" />
          <div className="h-6 w-32 animate-pulse bg-white/10" />
          <div className="mt-4 space-y-2">
            <div className="h-4 w-full max-w-md animate-pulse bg-white/5" />
            <div className="h-4 w-3/4 max-w-md animate-pulse bg-white/5" />
          </div>
          <div className="mt-6 h-11 w-48 animate-pulse bg-white/10" />
        </div>
      </div>
    </div>
  );
}
