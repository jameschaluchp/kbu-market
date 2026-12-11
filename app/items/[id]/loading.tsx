export default function ListingLoading() {
  return (
    <div aria-busy="true" aria-label="Loading listing" className="space-y-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="h-5 w-28 animate-pulse rounded bg-muted" />
        <div className="flex gap-2">
          <div className="h-10 w-24 animate-pulse rounded-md bg-muted" />
          <div className="h-10 w-24 animate-pulse rounded-md bg-muted" />
        </div>
      </div>

      <div className="grid items-start gap-x-7 gap-y-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="aspect-[16/10] w-full animate-pulse rounded-md bg-muted md:aspect-[4/3]" />
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="h-8 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          </div>
          <div className="panel space-y-2 p-3">
            <div className="h-3.5 w-16 animate-pulse rounded bg-muted" />
            <div className="h-5 w-40 animate-pulse rounded bg-muted" />
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
          </div>
          <div className="panel space-y-3 p-4">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-9 w-28 animate-pulse rounded bg-muted" />
            <div className="h-11 w-full animate-pulse rounded-md bg-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
