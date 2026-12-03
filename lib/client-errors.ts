/**
 * Turns any failed response into a plain BM/English message (F11).
 *
 * Our own routes send { error: { message, reference } }. Some failures never
 * reach our code: the Vercel firewall answers 429 itself when the rate limit
 * is hit (T07), and a platform error may not be JSON. Those still get a clear
 * message instead of "no connection".
 */
import { messageFor, type Bilingual, type ErrorKind } from "./errors";
import type { Lang } from "./i18n";

export type FriendlyError = { message: string; reference: string | null };

type ErrorBody = { error?: { message?: Partial<Bilingual>; reference?: unknown } };

export function friendlyError(status: number, body: unknown, lang: Lang): FriendlyError {
  const error = (body as ErrorBody | null)?.error;
  const ours = error?.message?.[lang];
  if (typeof ours === "string" && ours.length > 0) {
    return { message: ours, reference: typeof error?.reference === "string" ? error.reference : null };
  }
  const kind: ErrorKind =
    status === 429 ? "rate_limited"
    : status === 413 ? "too_large"
    : status === 504 ? "provider_timeout"
    : status === 502 || status === 503 ? "provider_failed"
    : status >= 400 && status < 500 ? "bad_input"
    : "internal";
  return { message: messageFor(kind)[lang], reference: null };
}
