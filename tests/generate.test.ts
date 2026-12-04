import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../app/api/generate/route";
import { fitMinutes, mockProvider } from "../lib/ai/mock";
import { ProviderError, type GenerateProvider } from "../lib/ai/provider";
import { CONFIG, resolveStandard } from "../lib/curriculum";
import { REFERENCE_CODE_PATTERN } from "../lib/errors";
import { handleGenerate } from "../lib/generate";
import { lessonSchema } from "../lib/schema";

const input = {
  form: 2,
  topicId: "f2-haba-suhu",
  learningStandardId: "f2-haba-suhu-2",
  durationMinutes: 45,
  theme: "energy",
  proficiency: "mixed",
  language: "en",
};

const post = (body: unknown, raw?: string) =>
  POST(
    new Request("https://example.test/api/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: raw ?? JSON.stringify(body),
    }),
  );

beforeEach(() => {
  // Vercel runs these tests during production builds too; the main path uses sample data, so act as a preview.
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("the mock AI", () => {
  it("fits the 5E stages to the chosen length, at least a minute each", () => {
    for (const total of [30, 45, 60, 61, 90, 120]) {
      const m = fitMinutes([5, 20, 10, 15, 10], total);
      expect(m.reduce((a, b) => a + b, 0)).toBe(total);
      expect(Math.min(...m)).toBeGreaterThanOrEqual(1);
    }
    expect(fitMinutes([1, 1, 1, 1, 96], 5)).toEqual([1, 1, 1, 1, 1]);
  });
});

describe("POST /api/generate: main path", () => {
  it("returns a complete lesson that passes the schema, with a reference code", async () => {
    const res = await post(input);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.reference).toMatch(REFERENCE_CODE_PATTERN);
    expect(lessonSchema.safeParse(body.lesson).success).toBe(true);
  });

  it("fits the lesson to the teacher's 45 minutes", async () => {
    const { lesson } = await (await post(input)).json();
    const total = lesson.teachingSequence.reduce((a: number, s: { minutes: number }) => a + s.minutes, 0);
    expect(total).toBe(45);
  });

  it("attaches the official curriculum from the data file, in the chosen language", async () => {
    const { lesson } = await (await post(input)).json();
    const record = resolveStandard(2, "f2-haba-suhu", "f2-haba-suhu-2")!;
    expect(lesson.curriculum).toMatchObject({
      recordId: record.id,
      learningStandardCode: record.learningStandardCode,
      learningStandardText: record.learningStandardText.en,
      edition: "KSSM",
    });
    expect(lesson.sources.curriculumRecordId).toBe(record.id);
  });

  it("overwrites any curriculum the provider wrote", async () => {
    const liar: GenerateProvider = {
      name: "liar",
      async generateLesson(req) {
        const r = await mockProvider.generateLesson(req);
        const draft = r.draft as { curriculum: { learningStandardCode: string } };
        draft.curriculum.learningStandardCode = "9.9.9 INVENTED";
        return r;
      },
    };
    const res = await handleGenerate(
      new Request("https://example.test", { method: "POST", body: JSON.stringify(input) }),
      liar,
    );
    const { lesson } = await res.json();
    expect(lesson.curriculum.learningStandardCode).not.toContain("INVENTED");
  });
});

describe("POST /api/generate: refused requests (failure paths)", () => {
  const expectError = async (res: Response, status: number, kind: string) => {
    expect(res.status).toBe(status);
    const { error } = await res.json();
    expect(error.kind).toBe(kind);
    expect(error.reference).toMatch(REFERENCE_CODE_PATTERN);
    expect(Object.keys(error).sort()).toEqual(["kind", "message", "reference"]);
  };

  it("400 for a body that is not JSON", async () => {
    await expectError(await post(null, "{not json"), 400, "bad_input");
  });

  it("400 for a field outside the seven (e.g. a student name)", async () => {
    await expectError(await post({ ...input, studentName: "Aisyah" }), 400, "bad_input");
  });

  it("400 for a standard that belongs to another topic", async () => {
    await expectError(await post({ ...input, topicId: "f2-ekosistem" }), 400, "bad_input");
  });

  it("413 for an oversized request", async () => {
    const huge = { ...input, padding: "x".repeat(CONFIG.requestMaxBytes) };
    await expectError(await post(huge), 413, "too_large");
  });

  it("400 on production for sample curriculum, even with the right IDs", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    await expectError(await post(input), 400, "bad_input");
  });

  it("502 when the provider fails, never a broken lesson", async () => {
    const broken: GenerateProvider = {
      name: "broken",
      async generateLesson() {
        throw new Error("provider down");
      },
    };
    const req = new Request("https://example.test", { method: "POST", body: JSON.stringify(input) });
    await expectError(await handleGenerate(req, broken), 502, "provider_failed");
  });

  it("504 when the AI takes too long", async () => {
    const slow: GenerateProvider = {
      name: "slow",
      async generateLesson() {
        throw new ProviderError("provider_timeout", "timeout");
      },
    };
    const req = new Request("https://example.test", { method: "POST", body: JSON.stringify(input) });
    await expectError(await handleGenerate(req, slow), 504, "provider_timeout");
  });

  it("502 when the provider returns an incomplete lesson", async () => {
    const partial: GenerateProvider = {
      name: "partial",
      async generateLesson() {
        return { draft: { title: "Half a lesson" }, exemplarId: null, tokens: 10 };
      },
    };
    const req = new Request("https://example.test", { method: "POST", body: JSON.stringify(input) });
    await expectError(await handleGenerate(req, partial), 502, "provider_failed");
  });
});

describe("POST /api/generate: checks and retries (T09)", () => {
  const msInput = { ...input, language: "ms", durationMinutes: 45 };
  const send = (provider: GenerateProvider) =>
    handleGenerate(
      new Request("https://example.test/api/generate", { method: "POST", body: JSON.stringify(msInput) }),
      provider,
    );

  /** A provider that plays back a script of drafts or errors, recording what it was asked. */
  function scripted(steps: (((draft: Record<string, unknown>) => void) | ProviderError)[]) {
    const calls: { problems: string[] | undefined; timeoutMs: number | undefined }[] = [];
    const provider: GenerateProvider = {
      name: "scripted",
      async generateLesson(req) {
        calls.push({ problems: req.problems, timeoutMs: req.timeoutMs });
        const step = steps[Math.min(calls.length - 1, steps.length - 1)]!;
        if (step instanceof ProviderError) throw step;
        const good = await mockProvider.generateLesson(req);
        const draft = structuredClone(good.draft) as Record<string, unknown>;
        step(draft);
        // Not the mock: its language is checked like a real AI's.
        return { draft, exemplarId: good.exemplarId, tokens: 1000 };
      },
    };
    return { provider, calls };
  }

  const fine = () => {};
  const wrongMinutes = (d: Record<string, unknown>) => {
    (d.teachingSequence as { minutes: number }[])[0]!.minutes += 10;
  };
  const indonesian = (d: Record<string, unknown>) => {
    (d.objectives as string[])[0] = "Murid menerangkan kualitas penebat dan energi haba.";
  };

  function lastLog(): Record<string, unknown> {
    const lines = [...vi.mocked(console.info).mock.calls, ...vi.mocked(console.error).mock.calls].flat();
    return JSON.parse(String(lines.at(-1)));
  }

  it("a good first draft: no retry, attempts and tokens logged", async () => {
    const { provider, calls } = scripted([fine]);
    expect((await send(provider)).status).toBe(200);
    expect(calls).toHaveLength(1);
    expect(lastLog()).toMatchObject({ status: 200, attempts: 1, tokens: 1000 });
  });

  it("minutes that do not add up: retried with the fix named, then succeeds", async () => {
    const { provider, calls } = scripted([wrongMinutes, fine]);
    const res = await send(provider);
    expect(res.status).toBe(200);
    expect(calls).toHaveLength(2);
    expect(calls[0]!.problems).toEqual([]);
    expect(calls[1]!.problems!.join(" ")).toMatch(/exactly 45/);
    expect(lastLog()).toMatchObject({ attempts: 2, tokens: 2000, cause: "check_minutes" });
  });

  it("Indonesian spelling in a Bahasa Melayu lesson: retried with the standard forms named", async () => {
    const { provider, calls } = scripted([indonesian, fine]);
    expect((await send(provider)).status).toBe(200);
    expect(calls[1]!.problems!.join(" ")).toMatch(/kualitas → kualiti/);
  });

  it("an incomplete draft: retried with the broken fields named", async () => {
    const { provider, calls } = scripted([(d) => delete d.rubric, fine]);
    expect((await send(provider)).status).toBe(200);
    expect(calls[1]!.problems!.join(" ")).toMatch(/rubric/);
  });

  it("still broken after 2 retries: 502 with a reference code, never a broken lesson", async () => {
    const { provider, calls } = scripted([wrongMinutes]);
    const res = await send(provider);
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.error.kind).toBe("provider_failed");
    expect(body.error.reference).toMatch(REFERENCE_CODE_PATTERN);
    expect(body.lesson).toBeUndefined();
    expect(calls).toHaveLength(CONFIG.maxRetries + 1);
    expect(lastLog()).toMatchObject({ status: 502, cause: "check_minutes-check_minutes-check_minutes", attempts: 3 });
  });

  it("a busy provider (429) or server error is retried", async () => {
    const { provider, calls } = scripted([new ProviderError("provider_failed", "http_429"), fine]);
    expect((await send(provider)).status).toBe(200);
    expect(calls).toHaveLength(2);
  });

  it("a refused request with a detail code (http_400_...) is not retried either", async () => {
    const { provider, calls } = scripted([new ProviderError("provider_failed", "http_400_api_key_invalid")]);
    expect((await send(provider)).status).toBe(502);
    expect(calls).toHaveLength(1);
  });

  it("a wrong key (HTTP 400/403) is not retried: the same every time", async () => {
    const { provider, calls } = scripted([new ProviderError("provider_failed", "http_403")]);
    expect((await send(provider)).status).toBe(502);
    expect(calls).toHaveLength(1);
  });

  it("a timeout is 504 and not retried", async () => {
    const { provider, calls } = scripted([new ProviderError("provider_timeout", "timeout")]);
    expect((await send(provider)).status).toBe(504);
    expect(calls).toHaveLength(1);
  });

  it("no retry once too little time is left, and each attempt gets only the time remaining", async () => {
    let now = 1_000_000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    const { provider, calls } = scripted([wrongMinutes]);
    const slow: GenerateProvider = {
      name: "slow",
      async generateLesson(req) {
        const out = await provider.generateLesson(req);
        now += 95_000; // the first attempt uses 95 of the 110 seconds
        return out;
      },
    };
    const res = await send(slow);
    expect(res.status).toBe(502);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.timeoutMs).toBe(CONFIG.aiTotalSeconds * 1000);
  });
});
