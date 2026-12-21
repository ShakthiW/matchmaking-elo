"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

// Shown when a page fails to load. Server errors arrive without details in
// production; error.digest matches the server log entry.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md py-16 text-center space-y-4">
      <h1 className="text-2xl font-black tracking-tight">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">
        This page didn&apos;t load. It&apos;s usually a brief connection problem, so try again in a
        moment.
      </p>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        <button
          type="button"
          onClick={() => retry()}
          className="btn-tactile-court inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
        <Link
          href="/app"
          className="inline-flex items-center rounded-xl border border-border px-5 py-2.5 text-sm font-bold hover:bg-surface-muted"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
