/**
 * Errors the teacher can understand, and logs that never hold lesson content.
 *
 * Rules (SPEC 9.3, 10; AGENTS.md):
 * - Every error the teacher sees has a plain BM/English message and a reference code.
 * - Technical detail goes to the logs, never to the browser.
 * - Logs hold only: reference code, route, status, timing, token count, and short
 *   fixed codes naming the provider and why it failed (e.g. "gemini:gemini-3.5-flash",
 *   "http_429"). Codes must match LOG_CODE_PATTERN or they are dropped.
 *   Never prompts, lesson content, teacher-entered text or personal data.
 */

export type ErrorKind =
  | "bad_input"
  | "too_large"
  | "rate_limited"
  | "provider_failed"
  | "provider_timeout"
  | "not_found"
  | "internal";

export type Bilingual = { ms: string; en: string };

const STATUS: Record<ErrorKind, number> = {
  bad_input: 400,
  not_found: 404,
  too_large: 413,
  rate_limited: 429,
  internal: 500,
  provider_failed: 502,
  provider_timeout: 504,
};

const MESSAGES: Record<ErrorKind, Bilingual> = {
  bad_input: {
    ms: "Sebahagian pilihan tidak sah. Sila semak borang dan cuba lagi.",
    en: "Some of your choices are not valid. Please check the form and try again.",
  },
  too_large: {
    ms: "Permintaan terlalu panjang. Sila pendekkan teks dan cuba lagi.",
    en: "The request is too long. Please shorten the text and try again.",
  },
  rate_limited: {
    ms: "Terlalu banyak permintaan. Sila cuba lagi dalam beberapa minit.",
    en: "Too many requests. Please try again in a few minutes.",
  },
  provider_failed: {
    ms: "Perkhidmatan pelajaran sedang sibuk. Sila cuba lagi.",
    en: "The lesson service is busy. Please try again.",
  },
  provider_timeout: {
    ms: "Perkhidmatan pelajaran mengambil masa terlalu lama. Sila cuba lagi.",
    en: "The lesson service took too long. Please try again.",
  },
  not_found: {
    ms: "Halaman ini tidak wujud.",
    en: "This page does not exist.",
  },
  internal: {
    ms: "Maaf, berlaku ralat. Sila cuba lagi. Jika masalah berterusan, kongsi kod rujukan ini.",
    en: "Sorry, something went wrong. Please try again. If it keeps happening, share this reference code.",
  },
};

export function statusFor(kind: ErrorKind): number {
  return STATUS[kind];
}

export function messageFor(kind: ErrorKind): Bilingual {
  return MESSAGES[kind];
}

export const ERROR_KINDS = Object.keys(STATUS) as ErrorKind[];

/** A short code a teacher can read out or type, e.g. "GS-7K3Q9XAM". No ambiguous characters. */
export function newReferenceCode(): string {
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  let code = "";
  for (const b of bytes) code += alphabet[b % alphabet.length];
  return `GS-${code}`;
}

export const REFERENCE_CODE_PATTERN = /^GS-[2-9A-HJKMNP-Z]{8}$/;

/** The only fields a log line may ever contain. */
export type LogEvent = {
  reference: string;
  route: string;
  status: number;
  durationMs: number;
  tokens?: number;
  kind?: ErrorKind;
  /** Which provider and model answered, e.g. "gemini:gemini-3.5-flash". */
  provider?: string;
  /** Why the provider failed, as a fixed code from lib/ai or lib/checks, e.g. "finish_max_tokens", "check_minutes". */
  cause?: string;
  /** How many times the AI was asked (1 = no retry). */
  attempts?: number;
};

const ALLOWED_LOG_FIELDS = [
  "reference",
  "route",
  "status",
  "durationMs",
  "tokens",
  "kind",
  "provider",
  "cause",
  "attempts",
] as const;

/** Short codes only: anything longer or with other characters could be content, so it is dropped. */
export const LOG_CODE_PATTERN = /^[a-z0-9_.:-]{1,60}$/;
const CODE_FIELDS = new Set<string>(["provider", "cause"]);

/** Builds the log line from allowed fields only, so content can never slip in, even by mistake. */
export function toLogLine(event: LogEvent): string {
  const source = event as Record<string, unknown>;
  const safe: Record<string, unknown> = {};
  for (const key of ALLOWED_LOG_FIELDS) {
    const value = source[key];
    if (CODE_FIELDS.has(key) && !(typeof value === "string" && LOG_CODE_PATTERN.test(value))) continue;
    if (typeof value === "string" || typeof value === "number") safe[key] = value;
  }
  return JSON.stringify({ app: "greenstem", ...safe });
}

export function logEvent(event: LogEvent): void {
  const line = toLogLine(event);
  if (event.status >= 500) console.error(line);
  else console.info(line);
}

/** The body the browser receives for an error: a kind, a bilingual message and a reference code. Nothing else. */
export type ErrorBody = {
  error: { kind: ErrorKind; message: Bilingual; reference: string };
};

export function errorBody(kind: ErrorKind, reference: string): ErrorBody {
  return { error: { kind, message: messageFor(kind), reference } };
}

/** For API routes: logs the event and returns a safe JSON error response. */
export function errorResponse(
  kind: ErrorKind,
  route: string,
  startedAt: number,
  codes: { provider?: string; cause?: string; attempts?: number; tokens?: number } = {},
): Response {
  const reference = newReferenceCode();
  const status = statusFor(kind);
  logEvent({ reference, route, status, kind, durationMs: Math.round(Date.now() - startedAt), ...codes });
  return Response.json(errorBody(kind, reference), { status });
}
