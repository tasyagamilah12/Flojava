export default function AdminComplaintsLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="border-b border-border pb-6 space-y-2">
        <div className="h-4 w-32 rounded bg-cream" />
        <div className="h-9 w-64 rounded-xl bg-cream" />
      </div>

      <div className="flex gap-2">
        <div className="h-9 w-28 rounded-xl bg-cream" />
        <div className="h-9 w-28 rounded-xl bg-cream" />
      </div>

      <div className="space-y-4">
        {[1, 2, 3].map((card) => (
          <div key={card} className="h-40 rounded-2xl border border-border bg-white p-6" />
        ))}
      </div>
    </div>
  );
}
