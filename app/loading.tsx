export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading marketplace listings" className="grid gap-6 lg:grid-cols-[205px_minmax(0,1fr)]">
      <aside className="hidden space-y-4 border-r border-border pr-5 lg:block">
        <div className="h-6 w-20 animate-pulse rounded bg-muted" />
        {[1, 2, 3, 4].map(item => (
          <div key={item} className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
          </div>
        ))}
      </aside>

      <div className="min-w-0 space-y-4">
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded bg-muted" />
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        </div>

        <div className="flex gap-5 border-b border-border pb-2.5">
          <div className="h-5 w-24 animate-pulse rounded bg-muted" />
          <div className="h-5 w-24 animate-pulse rounded bg-muted" />
          <div className="h-5 w-20 animate-pulse rounded bg-muted" />
        </div>

        <div className="grid divide-y divide-border md:grid-cols-3 md:gap-x-4 md:gap-y-6 md:divide-y-0 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 py-3 md:grid-cols-1 md:gap-2 md:py-0"
            >
              <div className="aspect-square w-full animate-pulse rounded-md bg-muted" />
              <div className="space-y-2">
                <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-6 w-20 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
