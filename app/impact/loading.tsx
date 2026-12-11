export default function ImpactLoading() {
  return (
    <div aria-busy="true" aria-label="Loading community impact" className="space-y-6">
      <div className="flex items-start justify-between border-b border-border pb-4">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded bg-muted" />
          <div className="h-4 w-64 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-md bg-muted" />
      </div>
      <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map(card => (
          <div key={card} className="panel space-y-2 p-4">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-8 w-20 animate-pulse rounded bg-muted" />
            <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="panel h-72 animate-pulse bg-muted/50" />
        <div className="panel h-72 animate-pulse bg-muted/50" />
      </div>
    </div>
  );
}
