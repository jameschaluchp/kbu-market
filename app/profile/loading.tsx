export default function ProfileLoading() {
  return (
    <div aria-busy="true" aria-label="Loading profile" className="space-y-5">
      <div className="panel p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="h-4 w-16 animate-pulse rounded bg-muted" />
            <div className="h-7 w-44 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-10 w-24 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
          {[1, 2, 3, 4].map(item => (
            <div key={item} className="space-y-1.5">
              <div className="h-3.5 w-16 animate-pulse rounded bg-muted" />
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="panel space-y-4 p-5">
          <div className="h-6 w-36 animate-pulse rounded bg-muted" />
          <div className="h-9 w-32 animate-pulse rounded bg-muted" />
          <div className="h-16 w-full animate-pulse rounded-md bg-muted" />
          <div className="space-y-3 pt-2">
            {[1, 2, 3].map(row => (
              <div key={row} className="h-11 w-full animate-pulse rounded bg-muted" />
            ))}
          </div>
        </div>
        <div className="panel space-y-4 p-5">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map(tab => (
              <div key={tab} className="h-11 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
          {[1, 2, 3].map(row => (
            <div key={row} className="flex items-center gap-3">
              <div className="size-14 shrink-0 animate-pulse rounded-md bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
