export default function AdminLoading() {
  return (
    <div className="space-y-8">
      <div className="h-8 w-40 animate-pulse bg-white/10" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse border border-white/10 bg-white/[0.03]" />
        ))}
      </div>
      <div className="h-64 w-full animate-pulse border border-white/10 bg-white/[0.03]" />
    </div>
  );
}
