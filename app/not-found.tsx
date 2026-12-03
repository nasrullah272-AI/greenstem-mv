import Link from "next/link";
import { messageFor } from "@/lib/errors";

export default function NotFound() {
  const msg = messageFor("not_found");
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">GreenSTEM</p>
      <h1 className="text-2xl font-semibold">{msg.ms}</h1>
      <p className="text-muted" lang="en">{msg.en}</p>
      <Link
        href="/"
        className="w-fit rounded-lg bg-brand px-4 py-2 font-medium text-white hover:opacity-90"
      >
        Kembali ke Laman Utama · Back to Home
      </Link>
    </main>
  );
}
