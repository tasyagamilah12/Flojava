export default function AdminVendorsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="border-b border-border pb-6 space-y-2">
        <div className="h-4 w-32 rounded bg-cream" />
        <div className="h-9 w-64 rounded-xl bg-cream" />
        <div className="h-4 w-80 max-w-full rounded bg-cream" />
      </div>

      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className="h-9 w-24 rounded-xl bg-cream" />
        ))}
      </div>

      <div className="rounded-3xl border border-border bg-white p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="h-12 rounded-xl bg-cream/60" />
        ))}
      </div>
    </div>
  );
}
