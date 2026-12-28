import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import PptxGenJS from "pptxgenjs";
import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { PRINT_PARTS, partText } from "../lib/export";
import { handleGenerate, type GenerateSuccess } from "../lib/generate";
import { mockProvider } from "../lib/ai/mock";
import { dictionary, type Lang } from "../lib/i18n";
import { IDENTITY } from "../lib/identity";
import { exemplarLabel, labelLine, lessonLabelText } from "../lib/labels";
import { fillDeck } from "../lib/pptx";
import { exemplarsFileSchema, type LessonInput } from "../lib/schema";
import { buildSlides } from "../lib/slides";

const exemplars = exemplarsFileSchema.parse(exemplarsJson);
const lesson = exemplars[0]!.lesson;
const input: LessonInput = { form: 2, topicId: "f2-haba-suhu", learningStandardId: "f2-haba-suhu-2", durationMinutes: 60, theme: "energy", proficiency: "mixed", language: "ms" };
const LANGS: Lang[] = ["ms", "en"];
const post = (provider: Parameters<typeof handleGenerate>[1]) =>
  handleGenerate(new Request("http://localhost/api/generate", { method: "POST", body: JSON.stringify(input) }), provider);

describe("F13 for lessons: what the lesson is (SPEC 18.4)", () => {
  it("the server says a mock is a mock", async () => {
    const body = (await (await post(mockProvider)).json()) as GenerateSuccess;
    expect(body.origin).toBe("mock");
  });

  it("the server says a lesson from an AI provider is a new AI draft", async () => {
    const ai = { name: "fake-ai", generateLesson: async () => ({ draft: lesson, exemplarId: null, tokens: 1 }) };
    const body = (await (await post(ai)).json()) as GenerateSuccess;
    expect(body.origin).toBe("new_ai_draft");
  });

  it("'reviewed' needs the status, a named reviewer and a date; anything less is a mock", () => {
    expect(exemplarLabel({ reviewStatus: "reviewed", reviewer: "Dr Contoh", date: "2027-01-01" }).origin).toBe("reviewed_exemplar");
    expect(exemplarLabel({ reviewStatus: "reviewed", reviewer: null, date: "2027-01-01" }).origin).toBe("mock");
    expect(exemplarLabel({ reviewStatus: "reviewed", reviewer: "  ", date: "2027-01-01" }).origin).toBe("mock");
    expect(exemplarLabel({ reviewStatus: "reviewed", reviewer: "Dr Contoh", date: null }).origin).toBe("mock");
    expect(exemplarLabel({ reviewStatus: "sample", reviewer: "Dr Contoh", date: "2027-01-01" }).origin).toBe("mock");
  });

  it("today's exemplar file holds no reviewed lesson", () => {
    for (const e of exemplars) expect(exemplarLabel(e).origin).not.toBe("reviewed_exemplar");
    expect(exemplars.map((e) => [e.id, exemplarLabel(e).origin])).toEqual([["E-03", "mock"], ["E-04", "prior_ai_draft"], ["E-05", "prior_ai_draft"]]);
  });

  it.each(LANGS)("the four lesson types read differently, and a mock is never called an AI draft (%s)", (lang) => {
    const t = dictionary(lang).results;
    const badges = Object.values(t.origins).map((o) => o.badge);
    expect(new Set(badges).size).toBe(4);
    const mock = Object.values(lessonLabelText({ origin: "mock" }, t)).join(" ");
    expect(mock).not.toMatch(/Draf AI|AI draft|AI-generated draft/);
    // Who first typed the sample is not certain, so the notice speaks only for this app's AI service.
    expect(mock).toMatch(/perkhidmatan AI aplikasi ini|this app's AI service/);
  });

  it("a reviewed exemplar names its reviewer and date", () => {
    const text = lessonLabelText({ origin: "reviewed_exemplar", reviewer: "Dr Contoh", date: "2027-01-01" }, dictionary("en").results);
    expect(text.notice).toContain("Dr Contoh");
    expect(text.notice).toContain("2027-01-01");
    expect(text.notice).not.toContain("{");
  });
});

describe("F13 for lessons: what the curriculum record is", () => {
  it.each(LANGS)("a SAMPLE record never claims to be validated (%s)", (lang) => {
    const t = dictionary(lang).results;
    expect(t.records.sample.note).toMatch(/SAMP(EL|LE)/);
    expect(t.records.sample.note).not.toMatch(/disahkan|validated/);
    expect(t.records.sample.badge).not.toBe(t.records.validated.badge);
  });

  it("every slide, the PowerPoint and every teacher print part carry both labels", async () => {
    const t = dictionary("ms");
    const line = labelLine({ origin: "mock" }, lesson, t.results);
    const slides = buildSlides(lesson, input, t, { origin: "mock" });
    for (const s of slides) expect(s.label).toBe(line);
    for (const p of PRINT_PARTS.filter((x) => x !== "worksheet")) expect(partText(lesson, p, t.results, "ms", { origin: "mock" })).toContain(line);
    expect(((await fillDeck(new PptxGenJS(), slides, dictionary("ms").results.visuals).write({ outputType: "nodebuffer" })) as Buffer).length).toBeGreaterThan(10_000);
  });
});

describe("identity (SPEC 18.4)", () => {
  it("uses the approved wording exactly", () => {
    expect(Object.values(IDENTITY)).toEqual([
      "GreenSTEM",
      "From Policy to Practice",
      "Integrated Sustainability Education Delivery System",
      "Better Learning. Smarter Resources. Sustainable Public Value.",
      "Offline-First · AI-Enabled · Human-Led",
      "Sustainability-driven. Human-led. AI-enabled. Offline-first.",
      "PRESTIJ CPS-SC 2026 — Consultancy Demonstration Prototype",
    ]);
  });

  it("no screen text implies KPM ownership or endorsement", () => {
    const files = ["app", "components", "lib/i18n", "standalone"].flatMap((d) =>
      readdirSync(d, { recursive: true, encoding: "utf8" }).filter((f) => /\.(ts|tsx|mjs|js)$/.test(f)).map((f) => join(d, f)),
    );
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/Kementerian Pendidikan|Ministry of Education|Pusat Pendidikan STEM/);
  });
});
