export default function AdminCategoriesLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 animate-pulse">
      <div className="border-b border-border pb-6 space-y-2">
        <div className="h-4 w-32 rounded bg-cream" />
        <div className="h-9 w-56 rounded-xl bg-cream" />
      </div>

      <div className="h-24 rounded-2xl border border-border bg-white p-6" />

      <div className="rounded-3xl border border-border bg-white p-6 space-y-3">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="h-14 rounded-xl bg-cream/60" />
        ))}
      </div>
    </div>
  );
}
