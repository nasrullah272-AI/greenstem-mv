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

/** The HTTP request for one lesson. The key travels only in a header. */
export function buildGeminiRequest(
  prompt: LessonPrompt,
  opts: Pick<GeminiOptions, "apiKey" | "model" | "maxOutputTokens"> & { schema: unknown },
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
          responseFormat: { text: { mimeType: "application/json", schema: opts.schema } },
        },
      }),
    },
  };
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
        // Status only: Google's error body can echo parts of the request.
        throw new ProviderError("provider_failed", `http_${res.status}`);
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
      const schema = opts.schema ? opts.schema() : lessonDraftJsonSchema();
      const { draft, tokens } = await call(prompt, schema, request.timeoutMs);
      return { draft, exemplarId: prompt.exemplarId, tokens };
    },
    async regenerateSection(request: RegenerateRequest): Promise<SectionResult> {
      const prompt = buildRegeneratePrompt(request);
      const schema = opts.schema ? opts.schema() : sectionJsonSchema(request.sectionId);
      return call(prompt, schema, request.timeoutMs);
    },
  };
}
