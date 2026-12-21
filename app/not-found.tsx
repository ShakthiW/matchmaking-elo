import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center space-y-4">
      <p className="text-xs font-extrabold uppercase tracking-wider text-court-strong">404</p>
      <h1 className="text-2xl font-black tracking-tight">We couldn&apos;t find that page</h1>
      <p className="text-sm text-muted-foreground">
        The link may be old, or the match, session or player may have been removed.
      </p>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        <Link
          href="/app"
          className="btn-tactile-court inline-flex items-center rounded-xl px-5 py-2.5 text-sm font-extrabold"
        >
          Go home
        </Link>
        <Link
          href="/discover"
          className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-bold hover:bg-surface-muted"
        >
          Find players
        </Link>
      </div>
    </div>
  );
}
