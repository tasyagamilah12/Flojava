export default function AdminDashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-pulse">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <div className="h-4 w-36 rounded bg-cream" />
          <div className="h-9 w-72 rounded-xl bg-cream" />
          <div className="h-4 w-96 max-w-full rounded bg-cream" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-36 rounded-xl bg-cream" />
          <div className="h-10 w-44 rounded-xl bg-cream" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-32 rounded-2xl border border-border bg-white p-5">
            <div className="h-3 w-24 rounded bg-cream" />
            <div className="mt-3 h-7 w-32 rounded bg-cream" />
            <div className="mt-3 h-3 w-20 rounded bg-cream" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 h-80 rounded-3xl border border-border bg-white p-6" />
        <div className="lg:col-span-5 h-80 rounded-3xl border border-border bg-white p-6" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 h-72 rounded-3xl border border-border bg-white p-6" />
        <div className="lg:col-span-5 h-72 rounded-3xl border border-border bg-white p-6" />
      </div>
    </div>
  );
}
