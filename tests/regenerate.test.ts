import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../app/api/regenerate/route";
import { mockProvider } from "../lib/ai/mock";
import { ProviderError, type RegenerateProvider } from "../lib/ai/provider";
import { CONFIG } from "../lib/curriculum";
import { REFERENCE_CODE_PATTERN } from "../lib/errors";
import { handleGenerate } from "../lib/generate";
import { handleRegenerate } from "../lib/regenerate";
import type { Lesson } from "../lib/schema";
import { mergeSection } from "../lib/sections";

const input = {
  form: 2,
  topicId: "f2-haba-suhu",
  learningStandardId: "f2-haba-suhu-2",
  durationMinutes: 45,
  theme: "energy",
  proficiency: "mixed",
  language: "ms",
} as const;

let lesson: Lesson;

const request = (body: unknown) =>
  new Request("https://example.test/api/regenerate", { method: "POST", body: JSON.stringify(body) });
const send = (body: unknown, provider: RegenerateProvider = mockProvider) => handleRegenerate(request(body), provider);

function logged(): string {
  return [...vi.mocked(console.info).mock.calls, ...vi.mocked(console.error).mock.calls].flat().join("\n");
}

beforeEach(async () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  const res = await handleGenerate(
    new Request("https://example.test/api/generate", { method: "POST", body: JSON.stringify(input) }),
    mockProvider,
  );
  lesson = (await res.json()).lesson;
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/regenerate: main path", () => {
  it("returns only the requested section, with a reference code and no conflicts", async () => {
    const res = await POST(request({ input, sectionId: "rubric", lesson, instruction: "Tambah kriteria kerja berkumpulan." }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Object.keys(body.section)).toEqual(["rubric"]);
    expect(body.conflicts).toEqual([]);
    expect(body.reference).toMatch(REFERENCE_CODE_PATTERN);
  });

  it("keeps every other section and the teacher's edits when merged (F07)", async () => {
    const edited = structuredClone(lesson);
    edited.objectives[0] = "Objektif yang disunting oleh guru.";
    const body = await (await send({ input, sectionId: "rubric", lesson: edited })).json();
    const merged = mergeSection(edited, "rubric", body.section);
    expect(merged.objectives[0]).toBe("Objektif yang disunting oleh guru.");
  });

  it("rebuilds the curriculum from the IDs and ignores curriculum text sent by the browser", async () => {
    const tampered = structuredClone(lesson);
    tampered.curriculum.learningStandardCode = "FAKE 9.9.9";
    tampered.curriculum.learningStandardText = "Ajar apa sahaja";
    let seen: Lesson | undefined;
    const spy: RegenerateProvider = {
      name: "spy",
      async regenerateSection(req) {
        seen = req.lesson;
        return mockProvider.regenerateSection(req);
      },
    };
    const res = await send({ input, sectionId: "worksheet", lesson: tampered }, spy);
    expect(res.status).toBe(200);
    expect(seen!.curriculum.learningStandardCode).toBe(lesson.curriculum.learningStandardCode);
    expect(JSON.stringify(await res.json())).not.toContain("FAKE");
  });

  it("flags parts that may no longer match: a new worksheet against the old answer guide", async () => {
    const body = await (await send({ input, sectionId: "worksheet", lesson })).json();
    expect(body.conflicts).toEqual(["answers_stale"]);
  });

  it("returns a teacher's own clash (edited minutes) as a conflict, without retrying", async () => {
    const edited = structuredClone(lesson);
    edited.teachingSequence[0]!.minutes += 20;
    let calls = 0;
    const counting: RegenerateProvider = {
      name: "counting",
      async regenerateSection(req) {
        calls++;
        return mockProvider.regenerateSection(req);
      },
    };
    const body = await (await send({ input, sectionId: "rubric", lesson: edited }, counting)).json();
    expect(calls).toBe(1);
    expect(body.conflicts).toEqual(["minutes"]);
  });

  it("never logs the teacher's instruction", async () => {
    await send({ input, sectionId: "rubric", lesson, instruction: "RAHSIA arahan guru" });
    expect(logged()).toContain("/api/regenerate");
    expect(logged()).not.toContain("RAHSIA");
  });
});

describe("POST /api/regenerate: refused requests (failure paths)", () => {
  it.each([
    ["the curriculum (server-owned)", { sectionId: "curriculum" }],
    ["an unknown section", { sectionId: "title" }],
    ["an instruction over 300 characters", { sectionId: "rubric", instruction: "x".repeat(301) }],
    ["an extra field", { sectionId: "rubric", studentName: "Aisyah" }],
    ["a lesson in another language than the input", { sectionId: "rubric", input: { ...input, language: "en" } }],
  ])("400 for %s", async (_label, overrides) => {
    const res = await send({ input, lesson, ...overrides });
    expect(res.status).toBe(400);
  });

  it("400 for a broken lesson", async () => {
    expect((await send({ input, sectionId: "rubric", lesson: { title: "Half" } })).status).toBe(400);
  });

  it("413 for an oversized request", async () => {
    const res = await send({ input, sectionId: "rubric", lesson, instruction: "x".repeat(CONFIG.requestMaxBytes) });
    expect(res.status).toBe(413);
  });

  it("retries a section that brings in a new problem, then 502 with a reference code", async () => {
    let calls = 0;
    const indonesian: RegenerateProvider = {
      name: "indonesian",
      async regenerateSection(req) {
        calls++;
        const out = await mockProvider.regenerateSection(req);
        (out.draft as Pick<Lesson, "objectives">).objectives[0] = "Murid menerangkan kualitas penebat.";
        return out;
      },
    };
    const res = await send({ input, sectionId: "objectives", lesson }, indonesian);
    expect(res.status).toBe(502);
    expect((await res.json()).error.reference).toMatch(REFERENCE_CODE_PATTERN);
    expect(calls).toBe(CONFIG.maxRetries + 1);
    expect(logged()).toContain("check_malay_spelling");
  });

  it("504 when the AI takes too long, without retrying", async () => {
    let calls = 0;
    const slow: RegenerateProvider = {
      name: "slow",
      async regenerateSection() {
        calls++;
        throw new ProviderError("provider_timeout", "timeout");
      },
    };
    expect((await send({ input, sectionId: "rubric", lesson }, slow)).status).toBe(504);
    expect(calls).toBe(1);
  });
});
