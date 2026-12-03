"use client";

import { messageFor } from "@/lib/errors";

// Next.js passes a digest for server errors; the same digest appears in the Vercel logs,
// so it serves as the reference code. No error message or stack is ever shown.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const msg = messageFor("internal");
  const reference = error.digest ?? "GS-BROWSER";
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">GreenSTEM</p>
      <h1 className="text-2xl font-semibold">{msg.bm}</h1>
      <p className="text-muted" lang="en">{msg.en}</p>
      <p className="rounded-lg border border-line bg-paper px-3 py-2 font-mono text-sm">
        Kod rujukan · Reference code: <strong>{reference}</strong>
      </p>
      <button
        type="button"
        onClick={reset}
        className="w-fit rounded-lg bg-brand px-4 py-2 font-medium text-white hover:opacity-90"
      >
        Cuba lagi · Try again
      </button>
    </main>
  );
}
