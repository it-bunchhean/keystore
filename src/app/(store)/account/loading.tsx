export default function AccountLoading() {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-[710px]"
    >
      <span className="sr-only">Loading account page…</span>
      <div className="mx-auto mb-8 h-8 w-52 animate-pulse rounded-md bg-muted" />
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="h-4 w-16 animate-pulse rounded bg-muted" />
          <div className="h-[38px] w-40 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            <div className="h-[38px] w-full animate-pulse rounded-md bg-muted" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            <div className="h-[38px] w-full animate-pulse rounded-md bg-muted" />
          </div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-12 animate-pulse rounded bg-muted" />
          <div className="h-[38px] w-full animate-pulse rounded-md bg-muted" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-[38px] w-full animate-pulse rounded-md bg-muted" />
        </div>
        <div className="h-11 w-full animate-pulse rounded-md bg-muted" />
      </div>
    </section>
  );
}
