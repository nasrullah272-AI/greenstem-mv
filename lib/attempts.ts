/**
 * Ask the AI, check the answer, and retry with the problems named (T09),
 * shared by POST /api/generate and POST /api/regenerate.
 *
 * - At most config.maxRetries retries, all within config.aiTotalSeconds.
 * - A retry starts only with MIN_RETRY_MS or more left; each attempt gets only
 *   the time remaining.
 * - Not retried: a timeout (504), a wrong key or other 4xx, missing configuration.
 */
import { ProviderError, type ProviderErrorKind } from "./ai/provider-error";
import { CONFIG } from "./curriculum";

/** A retry needs enough time to be worth starting. */
export const MIN_RETRY_MS = 20_000;

/**
 * Worth asking again: a reply that was cut off, blocked, empty or not JSON, a
 * busy provider (429) or a server or network error. Not worth it: a timeout
 * (no time left), a wrong key or missing configuration (the same every time).
 */
export function isRetryable(err: ProviderError): boolean {
  if (err.kind === "provider_timeout") return false;
  if (err.code === "not_configured") return false;
  // The code may carry a safe detail after the status, e.g. "http_400_api_key_invalid".
  const http = /^http_(\d{3})(?:_|$)/.exec(err.code);
  if (http) {
    const status = Number(http[1]);
    return status === 429 || status >= 500;
  }
  return true;
}

/** One attempt's outcome: a usable value, or the problems to tell the AI next time. */
export type AttemptOutcome<T> =
  | { ok: true; value: T; tokens: number }
  | { ok: false; cause: string; problems: string[]; tokens: number };

export type AttemptsResult<T> =
  | { ok: true; value: T; tokens: number; attempts: number; trail: string }
  | { ok: false; kind: ProviderErrorKind; cause: string; tokens: number; attempts: number };

/** Every attempt's failure cause, oldest first, e.g. "check_minutes-timeout", short enough for a log code. */
function joinTrail(causes: string[]): string {
  let out = causes.join("-");
  while (out.length > 60 && causes.length > 1) out = (causes = causes.slice(1)).join("-");
  return out.slice(0, 60);
}

export async function runAttempts<T>(
  startedAt: number,
  attempt: (problems: string[], timeoutMs: number) => Promise<AttemptOutcome<T>>,
): Promise<AttemptsResult<T>> {
  const deadline = startedAt + CONFIG.aiTotalSeconds * 1000;
  let problems: string[] = [];
  let last: { kind: ProviderErrorKind; cause: string } = { kind: "provider_failed", cause: "unexpected" };
  let tokens = 0;
  let attempts = 0;
  const causes: string[] = [];

  while (attempts <= CONFIG.maxRetries) {
    const remaining = deadline - Date.now();
    if (attempts > 0 && remaining < MIN_RETRY_MS) break;
    attempts++;

    let outcome: AttemptOutcome<T>;
    try {
      outcome = await attempt(problems, remaining);
    } catch (err) {
      if (!(err instanceof ProviderError)) {
        causes.push("unexpected");
        break;
      }
      last = { kind: err.kind, cause: err.code };
      causes.push(err.code);
      if (!isRetryable(err)) break;
      problems = [];
      continue;
    }

    tokens += outcome.tokens;
    if (outcome.ok) return { ok: true, value: outcome.value, tokens, attempts, trail: joinTrail(causes) };
    last = { kind: "provider_failed", cause: outcome.cause };
    causes.push(outcome.cause);
    problems = outcome.problems;
  }

  return { ok: false, kind: last.kind, cause: joinTrail(causes) || last.cause, tokens, attempts };
}

/** Where a draft broke a schema, as paths and Zod's own messages (no lesson text). */
export function schemaProblems(issues: readonly { path: PropertyKey[]; message: string }[]): string[] {
  return issues
    .slice(0, 6)
    .map(
      (i) =>
        `Field ${i.path.map(String).join(".") || "(lesson)"} is not valid: ${i.message}. Follow the response schema exactly.`,
    );
}
