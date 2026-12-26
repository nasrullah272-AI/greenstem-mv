/**
 * Google Gemini, the only file that knows about it (SPEC 7, 9, 10; ARCHITECTURE 7).
 *
 * Paid tier only (owner decision, 4 Dec 2026). Called with fetch over Gemini's
 * REST API, so no SDK is added. The key and model come from server-only
 * environment variables and are never logged or sent to the browser.
 *
 * What comes back is untrusted: this file only turns it into a draft object.
 * The server then attaches the official curriculum and checks the whole lesson.
 */
import { buildLessonPrompt, buildRegeneratePrompt, type LessonPrompt } from "../prompts";
import { lessonDraftJsonSchema, sectionJsonSchema } from "./lesson-json-schema";
import type { GenerateRequest, LessonProvider, ProviderResult, RegenerateRequest, SectionResult } from "./provider";
import { ProviderError } from "./provider-error";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export type GeminiOptions = {
  apiKey: string;
  model: string;
  timeoutMs: number;
  maxOutputTokens: number;
  /** Gemini 3 and later: MINIMAL, LOW, MEDIUM or HIGH. Ignored for earlier models, which reject it. */
  thinkingLevel?: "MINIMAL" | "LOW" | "MEDIUM" | "HIGH";
  /** For tests: a stand-in for the network. */
  fetchImpl?: typeof fetch;
  /** For tests: the response schema to send. */
  schema?: () => unknown;
};

type GeminiPart = { text?: unknown; thought?: unknown };
type GeminiReply = {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  usageMetadata?: { totalTokenCount?: number };
};

/** thinkingLevel is for Gemini 3 and later; earlier models return an error if it is sent. */
export function supportsThinkingLevel(model: string): boolean {
  const major = /^gemini-(\d+)/.exec(model)?.[1];
  return major !== undefined && Number(major) >= 3;
}

/** The HTTP request for one lesson. The key travels only in a header. */
export function buildGeminiRequest(
  prompt: LessonPrompt,
  opts: Pick<GeminiOptions, "apiKey" | "model" | "maxOutputTokens" | "thinkingLevel"> & { schema: unknown },
): { url: string; init: RequestInit } {
  return {
    url: `${ENDPOINT}/${encodeURIComponent(opts.model)}:generateContent`,
    init: {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": opts.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: prompt.system }] },
        contents: [{ role: "user", parts: [{ text: prompt.user }] }],
        generationConfig: {
          maxOutputTokens: opts.maxOutputTokens,
          ...(opts.thinkingLevel && supportsThinkingLevel(opts.model)
            ? { thinkingConfig: { thinkingLevel: opts.thinkingLevel } }
            : {}),
          // generateContent takes the enum APPLICATION_JSON here (not "application/json", as the newer Interactions API does).
          responseFormat: { text: { mimeType: "APPLICATION_JSON", schema: opts.schema } },
        },
      }),
    },
  };
}

/**
 * A short, safe code for why Google refused a request, for the logs. Only fixed
 * vocabulary is kept: Google's reason code (e.g. API_KEY_INVALID), a field name
 * it did not recognise, or its status (e.g. INVALID_ARGUMENT). The free-text
 * message is never kept: it can echo parts of the request.
 */
export function errorDetail(body: unknown): string {
  const error = (body as { error?: { status?: unknown; message?: unknown; details?: unknown } } | null)?.error;
  if (!error) return "";
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9_.]/g, "")
      .slice(0, 45);
  const details = Array.isArray(error.details) ? error.details : [];
  const reason = details.map((d) => (d as { reason?: unknown })?.reason).find((r) => typeof r === "string");
  if (typeof reason === "string" && /^[A-Z0-9_]{2,60}$/.test(reason)) return clean(reason);
  const message = typeof error.message === "string" ? error.message : "";
  const unknownField = /Unknown name "([A-Za-z0-9_.]{1,60})"/.exec(message)?.[1];
  if (unknownField) return `unknown_${clean(unknownField)}`;
  const badField = /at '([A-Za-z0-9_.]{1,60})'/.exec(message)?.[1];
  if (badField) return `field_${clean(badField)}`;
  // Known schema limits, matched by fixed phrases only.
  if (/too many states/i.test(message)) return "schema_too_many_states";
  if (/nesting depth|too deep/i.test(message)) return "schema_too_deep";
  if (/schema/i.test(message)) return "schema_rejected";
  return typeof error.status === "string" && /^[A-Z_]{2,40}$/.test(error.status) ? clean(error.status) : "";
}

/** Pulls the lesson JSON out of Gemini's reply, or says plainly why it cannot. */
export function readGeminiReply(reply: GeminiReply): { draft: unknown; tokens: number } {
  const candidate = reply.candidates?.[0];
  if (!candidate) throw new ProviderError("provider_failed", "no_candidate");
  if (candidate.finishReason !== "STOP") {
    // MAX_TOKENS, SAFETY, RECITATION and the rest: never show a cut or blocked lesson.
    const reason = String(candidate.finishReason ?? "none").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30);
    throw new ProviderError("provider_failed", `finish_${reason}`);
  }
  const text = (candidate.content?.parts ?? [])
    .filter((p) => p.thought !== true && typeof p.text === "string")
    .map((p) => p.text as string)
    .join("");
  let draft: unknown;
  try {
    draft = JSON.parse(text);
  } catch {
    throw new ProviderError("provider_failed", "not_json");
  }
  const tokens = reply.usageMetadata?.totalTokenCount;
  return { draft, tokens: typeof tokens === "number" && tokens >= 0 ? tokens : 0 };
}

export function makeGeminiProvider(opts: GeminiOptions): LessonProvider {
  const doFetch = opts.fetchImpl ?? fetch;

  /** One call to Gemini: the prompt, the response shape and this attempt's time limit. */
  async function call(prompt: LessonPrompt, schema: unknown, requestTimeoutMs?: number) {
    const { url, init } = buildGeminiRequest(prompt, { ...opts, schema });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(opts.timeoutMs, requestTimeoutMs ?? Infinity));
    try {
      const res = await doFetch(url, { ...init, signal: controller.signal });
      if (!res.ok) {
        // Status plus a safe code only (errorDetail): Google's message can echo parts of the request.
        const detail = errorDetail(await res.json().catch(() => null));
        throw new ProviderError("provider_failed", `http_${res.status}${detail ? `_${detail}` : ""}`);
      }
      return readGeminiReply((await res.json()) as GeminiReply);
    } catch (err) {
      if (err instanceof ProviderError) throw err;
      if (controller.signal.aborted) throw new ProviderError("provider_timeout", "timeout");
      throw new ProviderError("provider_failed", "network");
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    name: `gemini:${opts.model}`,
    async generateLesson(request: GenerateRequest): Promise<ProviderResult> {
      const prompt = buildLessonPrompt(request);
      const schema = opts.schema ? opts.schema() : lessonDraftJsonSchema(request.input.pathway !== undefined);
      const { draft, tokens } = await call(prompt, schema, request.timeoutMs);
      return { draft, exemplarId: prompt.exemplarId, tokens };
    },
    async regenerateSection(request: RegenerateRequest): Promise<SectionResult> {
      const prompt = buildRegeneratePrompt(request);
      const schema = opts.schema ? opts.schema() : sectionJsonSchema(request.sectionId, request.lesson.challenge !== undefined);
      return call(prompt, schema, request.timeoutMs);
    },
  };
}
