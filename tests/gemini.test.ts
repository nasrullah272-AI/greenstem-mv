import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildGeminiRequest, errorDetail, makeGeminiProvider, readGeminiReply, supportsThinkingLevel } from "../lib/ai/gemini";
import { lessonDraftJsonSchema, lessonDraftSchema, sectionJsonSchema, toGeminiSchema } from "../lib/ai/lesson-json-schema";
import { getProvider, ProviderError, type GenerateRequest } from "../lib/ai/provider";
import { CONFIG, resolveStandard } from "../lib/curriculum";
import { handleGenerate } from "../lib/generate";
import { buildLessonPrompt } from "../lib/prompts";
import { exemplarsFileSchema } from "../lib/schema";
import exemplarsJson from "../data/exemplars.json";

const FAKE_KEY = "TEST-KEY-not-real-0123456789";

const input = {
  form: 2 as const,
  topicId: "f2-haba-suhu",
  learningStandardId: "f2-haba-suhu-2",
  durationMinutes: 60,
  theme: "energy" as const,
  proficiency: "mixed" as const,
  language: "ms" as const,
};

/** A draft as the AI would write it: the exemplar without the server-owned fields. */
function exampleDraft(): Record<string, unknown> {
  const lesson: Record<string, unknown> = structuredClone(exemplarsFileSchema.parse(exemplarsJson)[0]!.lesson);
  delete lesson.curriculum;
  delete lesson.sources;
  return lesson;
}

function geminiReply(text: string, finishReason = "STOP") {
  return {
    candidates: [
      {
        content: { parts: [{ text: "thinking about heat…", thought: true }, { text }] },
        finishReason,
      },
    ],
    usageMetadata: { totalTokenCount: 4321 },
  };
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function provider(fetchImpl: typeof fetch, timeoutMs = 5000) {
  return makeGeminiProvider({
    apiKey: FAKE_KEY,
    model: "gemini-3.5-flash",
    timeoutMs,
    maxOutputTokens: 16000,
    fetchImpl,
    schema: () => ({ type: "object" }),
  });
}

function request(): GenerateRequest {
  const record = resolveStandard(input.form, input.topicId, input.learningStandardId, { allowSample: true });
  if (!record) throw new Error("sample record missing");
  return { input, record };
}

/** The ProviderError code a function throws. */
function codeOf(fn: () => unknown): string {
  try {
    fn();
  } catch (err) {
    expect(err).toBeInstanceOf(ProviderError);
    return (err as ProviderError).code;
  }
  throw new Error("expected a ProviderError");
}

async function failure(promise: Promise<unknown>): Promise<ProviderError> {
  try {
    await promise;
  } catch (err) {
    expect(err).toBeInstanceOf(ProviderError);
    return err as ProviderError;
  }
  throw new Error("expected a ProviderError");
}

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("choosing the provider", () => {
  it("uses the free mock on a preview with no key", () => {
    expect(getProvider({ VERCEL_ENV: "preview" }).name).toBe("mock");
  });

  it("never serves a mock lesson on production: no key means a clear error", async () => {
    const p = getProvider({ VERCEL_ENV: "production" });
    expect(p.name).toBe("unavailable");
    const err = await failure(p.generateLesson(request()));
    expect(err.code).toBe("not_configured");
  });

  it("uses Gemini with the configured model when a key is set, and AI_MODEL overrides it", () => {
    expect(getProvider({ VERCEL_ENV: "preview", GEMINI_API_KEY: FAKE_KEY }).name).toBe(`gemini:${CONFIG.aiModel}`);
    expect(getProvider({ GEMINI_API_KEY: FAKE_KEY, AI_MODEL: "gemini-2.5-flash" }).name).toBe(
      "gemini:gemini-2.5-flash",
    );
  });

  it("refuses a malformed model name rather than putting it in a URL", () => {
    expect(getProvider({ GEMINI_API_KEY: FAKE_KEY, AI_MODEL: "../models/x?key=1" }).name).toBe("unavailable");
  });
});

describe("the Gemini request", () => {
  const prompt = buildLessonPrompt(request());
  const { url, init } = buildGeminiRequest(prompt, {
    apiKey: FAKE_KEY,
    model: "gemini-3.5-flash",
    maxOutputTokens: 16000,
    schema: { type: "object" },
  });
  const body = JSON.parse(String(init.body));

  it("goes to the chosen model, with the key in a header only", () => {
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe(FAKE_KEY);
    expect(url).not.toContain(FAKE_KEY);
    expect(String(init.body)).not.toContain(FAKE_KEY);
  });

  it("sends our rules as the system instruction and the data as the user message", () => {
    expect(body.systemInstruction.parts[0].text).toBe(prompt.system);
    expect(body.contents[0].parts[0].text).toBe(prompt.user);
  });

  it("asks for JSON in the lesson shape, within the token cap", () => {
    expect(body.generationConfig.maxOutputTokens).toBe(16000);
    expect(body.generationConfig.responseFormat.text).toEqual({
      mimeType: "APPLICATION_JSON",
      schema: { type: "object" },
    });
  });
});

describe("reading Gemini's reply", () => {
  it("returns the draft and token count, ignoring the model's thinking", () => {
    const draft = exampleDraft();
    const out = readGeminiReply(geminiReply(JSON.stringify(draft)));
    expect(out.draft).toEqual(draft);
    expect(out.tokens).toBe(4321);
  });

  it("refuses a lesson cut off by the token cap", () => {
    expect(codeOf(() => readGeminiReply(geminiReply("{}", "MAX_TOKENS")))).toBe("finish_max_tokens");
  });

  it("refuses a blocked or empty reply", () => {
    expect(codeOf(() => readGeminiReply(geminiReply("{}", "SAFETY")))).toBe("finish_safety");
    expect(codeOf(() => readGeminiReply({}))).toBe("no_candidate");
  });

  it("refuses text that is not JSON", () => {
    expect(codeOf(() => readGeminiReply(geminiReply("Here is your lesson!")))).toBe("not_json");
  });
});

describe("calling Gemini (network stubbed)", () => {
  it("main path: returns the draft, the exemplar used and the tokens", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(geminiReply(JSON.stringify(exampleDraft()))));
    const out = await provider(fetchImpl as unknown as typeof fetch).generateLesson(request());
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(out.exemplarId).toBe("E-03");
    expect(out.tokens).toBe(4321);
  });

  it("an error from Google becomes provider_failed with the status only", async () => {
    const fetchImpl = async () => jsonResponse({ error: { message: `bad key ${FAKE_KEY}` } }, 400);
    const err = await failure(provider(fetchImpl as typeof fetch).generateLesson(request()));
    expect(err.kind).toBe("provider_failed");
    expect(err.code).toBe("http_400");
    expect(err.message).not.toContain(FAKE_KEY);
  });

  it("a network failure becomes provider_failed", async () => {
    const fetchImpl = async () => {
      throw new TypeError(`fetch failed for ${FAKE_KEY}`);
    };
    const err = await failure(provider(fetchImpl as typeof fetch).generateLesson(request()));
    expect(err.code).toBe("network");
    expect(err.message).not.toContain(FAKE_KEY);
  });

  it("a slow AI is cut off and becomes provider_timeout", async () => {
    const fetchImpl = (_url: unknown, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      });
    const err = await failure(provider(fetchImpl as typeof fetch, 20).generateLesson(request()));
    expect(err.kind).toBe("provider_timeout");
  });

  it("end to end: the server attaches the official curriculum and never logs the key", async () => {
    const fetchImpl = async () => jsonResponse(geminiReply(JSON.stringify(exampleDraft())));
    const req = new Request("https://example.test/api/generate", {
      method: "POST",
      body: JSON.stringify(input),
    });
    const res = await handleGenerate(req, provider(fetchImpl as typeof fetch));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.lesson.curriculum.recordId).toBe("f2-haba-suhu-2");
    const logged = [
      ...vi.mocked(console.info).mock.calls,
      ...vi.mocked(console.error).mock.calls,
    ]
      .flat()
      .join(" ");
    expect(logged).toContain("gemini:gemini-3.5-flash");
    expect(logged).toContain("4321");
    expect(logged).not.toContain(FAKE_KEY);
  });
});

describe("the lesson shape sent to Gemini", () => {
  it("the AI's part of the lesson accepts a good draft", () => {
    expect(lessonDraftSchema.safeParse(exampleDraft()).success).toBe(true);
  });

  it("sends a simpler shape: fields, types, enums and the fixed 5E tuple only", () => {
    const out = toGeminiSchema({
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      properties: {
        id: { type: "string", const: "engage" },
        code: { type: "string", pattern: "^\\d+$", minLength: 1, maxLength: 9 },
        stages: { type: "array", prefixItems: [{ type: "string" }, { type: "string" }], items: false },
      },
      required: ["id"],
      additionalProperties: false,
    });
    expect(out).toEqual({
      type: "object",
      properties: {
        id: { type: "string", enum: ["engage"] },
        code: { type: "string" },
        stages: { type: "array", prefixItems: [{ type: "string" }, { type: "string" }], minItems: 2, maxItems: 2 },
      },
      required: ["id"],
    });
  });

  it("built from the Zod lesson schema: no server-owned fields, five 5E stages, no unsupported keywords", () => {
    const schema = lessonDraftJsonSchema() as {
      properties: Record<string, { prefixItems?: unknown[] }>;
      required: string[];
    };
    expect(Object.keys(schema.properties)).not.toContain("curriculum");
    expect(Object.keys(schema.properties)).not.toContain("sources");
    expect(schema.required).toContain("teachingSequence");
    expect(schema.properties.teachingSequence!.prefixItems).toHaveLength(5);
    const text = JSON.stringify(schema);
    expect(text).not.toMatch(/"(pattern|minLength|maxLength|minimum|maximum|additionalProperties|\$schema|const)"/);
    // Item counts only on the fixed 5E tuple.
    expect(text.match(/"minItems"/g)).toHaveLength(1);
  });
});

describe("regenerating one section with Gemini (T10, network stubbed)", () => {
  it("sends the section's rules and data, and returns the section draft", async () => {
    let sent: { systemInstruction: { parts: { text: string }[] }; contents: { parts: { text: string }[] }[] } | null =
      null;
    const fetchImpl = async (_url: unknown, init?: RequestInit) => {
      sent = JSON.parse(String(init?.body));
      return jsonResponse(geminiReply(JSON.stringify({ rubric: exampleDraft().rubric })));
    };
    const lesson = exemplarsFileSchema.parse(exemplarsJson)[0]!.lesson;
    const out = await provider(fetchImpl as typeof fetch).regenerateSection({
      ...request(),
      lesson,
      sectionId: "rubric",
      instruction: "Tambah kriteria kerja berkumpulan.",
    });
    expect(out.draft).toEqual({ rubric: exampleDraft().rubric });
    expect(out.tokens).toBe(4321);
    expect(sent!.systemInstruction.parts[0]!.text).toContain("rewrites ONE section");
    expect(sent!.contents[0]!.parts[0]!.text).toContain('"section":"rubric"');
    expect(sent!.contents[0]!.parts[0]!.text).toContain("Tambah kriteria kerja berkumpulan.");
  });

  it("the response shape for a section holds only that section's fields", () => {
    const schema = sectionJsonSchema("objectives") as { properties: Record<string, unknown> };
    expect(Object.keys(schema.properties).sort()).toEqual(["objectives", "successCriteria"]);
  });
});

describe("tests never reach a real AI", () => {
  it("the test setup removes any AI key the build machine has", () => {
    expect(process.env.GEMINI_API_KEY).toBeUndefined();
    expect(getProvider().name).toBe("mock");
  });
});

describe("why Google refused a request: safe codes only", () => {
  it("keeps Google's reason code, an unknown field name or the status, never the message", () => {
    expect(
      errorDetail({
        error: {
          status: "INVALID_ARGUMENT",
          message: `API key not valid ${FAKE_KEY}`,
          details: [{ reason: "API_KEY_INVALID" }],
        },
      }),
    ).toBe("api_key_invalid");
    expect(
      errorDetail({
        error: { status: "INVALID_ARGUMENT", message: 'Invalid JSON payload. Unknown name "responseFormat" at \'generation_config\'' },
      }),
    ).toBe("unknown_responseformat");
    expect(errorDetail({ error: { status: "INVALID_ARGUMENT", message: "Murid Kelas 2 Bestari: kenapa panas?" } })).toBe(
      "invalid_argument",
    );
    expect(errorDetail(null)).toBe("");
  });

  it("puts the safe detail into the failure code", async () => {
    const fetchImpl = async () => jsonResponse({ error: { status: "NOT_FOUND", message: "models/x is not found" } }, 404);
    const err = await failure(provider(fetchImpl as typeof fetch).generateLesson(request()));
    expect(err.code).toBe("http_404_not_found");
  });
});

describe("thinking level (speed)", () => {
  const prompt = buildLessonPrompt(request());
  const config = (model: string) =>
    JSON.parse(
      String(
        buildGeminiRequest(prompt, { apiKey: FAKE_KEY, model, maxOutputTokens: 16000, thinkingLevel: "LOW", schema: {} })
          .init.body,
      ),
    ).generationConfig;

  it("is sent to Gemini 3 and later", () => {
    expect(config("gemini-3.5-flash").thinkingConfig).toEqual({ thinkingLevel: "LOW" });
    expect(supportsThinkingLevel("gemini-4-hydrogen")).toBe(true);
  });

  it("is never sent to earlier models, which reject it", () => {
    expect(config("gemini-2.5-flash").thinkingConfig).toBeUndefined();
    expect(supportsThinkingLevel("other-model")).toBe(false);
  });
});
