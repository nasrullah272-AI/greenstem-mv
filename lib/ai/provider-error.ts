/**
 * A provider failure the teacher can be told about.
 *
 * `code` is a short fixed code for our logs (e.g. "http_429", "finish_max_tokens",
 * "timeout"). It never holds the key, the prompt or the provider's reply.
 */
export type ProviderErrorKind = "provider_failed" | "provider_timeout";

export class ProviderError extends Error {
  readonly kind: ProviderErrorKind;
  readonly code: string;

  constructor(kind: ProviderErrorKind, code: string) {
    super(code);
    this.name = "ProviderError";
    this.kind = kind;
    this.code = code;
  }
}
