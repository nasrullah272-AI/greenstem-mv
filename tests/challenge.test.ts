import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DecisionWorksheetTab from "../components/results/DecisionWorksheetTab";
import GuideTab from "../components/results/GuideTab";
import PrintSummary from "../components/results/PrintSummary";
import StudentWorksheet from "../components/results/StudentWorksheet";
import exemplarsJson from "../data/exemplars.json";
import { lessonDraftJsonSchema, sectionJsonSchema } from "../lib/ai/lesson-json-schema";
import { mockProvider } from "../lib/ai/mock";
import { checkLesson } from "../lib/checks";
import { resolveStandard } from "../lib/curriculum";
import { editableFields } from "../lib/edit";
import { PRINT_PARTS, partText } from "../lib/export";
import { handleGenerate, type GenerateSuccess } from "../lib/generate";
import { dictionary, type Lang } from "../lib/i18n";
import { exemplarLabel } from "../lib/labels";
import { exemplarInput } from "../lib/offline/lessons";
import { readable } from "../lib/offline/saved";
import { buildLessonPrompt, buildRegeneratePrompt, PATHWAY_RULES } from "../lib/prompts";
import { handleRegenerate } from "../lib/regenerate";
import { optionStatus, studentWorksheet } from "../lib/results";
import { exemplarsFileSchema, lessonSchema, REGENERABLE_SECTIONS, type Exemplar, type Lesson, type LessonInput } from "../lib/schema";
import { pickSection } from "../lib/sections";
import { buildSlides } from "../lib/slides";

const [heat, cool] = exemplarsFileSchema.parse(exemplarsJson) as [Exemplar, Exemplar];
const LANGS: Lang[] = ["ms", "en"];
const coolLesson = () => structuredClone(cool.lesson);
const coolInput = exemplarInput(cool);
const heatInput = exemplarInput(heat);
const codes = (l: Lesson, input: LessonInput) => checkLesson(l, input).map((f) => f.code);
const post = (route: string, body: unknown) => new Request(`http://localhost${route}`, { method: "POST", body: JSON.stringify(body) });

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("F28: a lesson with a pathway must hold a real investigation", () => {
  it("Cool School passes every check, as an Engineer lesson of 120 minutes", () => {
    expect(coolInput).toMatchObject({ pathway: "engineer", durationMinutes: 120 });
    expect(codes(coolLesson(), coolInput)).toEqual([]);
  });

  it("the two altered lessons from the inspection now fail when a pathway is chosen", () => {
    const listening = structuredClone(heat.lesson);
    listening.teachingSequence[1].studentActions = ["Mendengar penerangan guru dan berbincang."];
    expect(codes(listening, { ...heatInput, pathway: "explore" })).toContain("fair_test");

    const rushed = coolLesson();
    rushed.teachingSequence[1].minutes = 1;
    rushed.teachingSequence[0].minutes += 34;
    expect(codes(rushed, coolInput)).toEqual(["test_time"]);
  });

  it.each<[string, (l: Lesson) => void]>([
    ["fair_test", (l) => (l.challenge!.fairTest.keptSame = ["Saiz kotak", "saiz kotak."])],
    ["fair_test", (l) => (l.challenge!.pathway = "explore")],
    ["evidence", (l) => delete l.decisionMaking.options[0]!.testStatus],
    ["evidence", (l) => l.decisionMaking.options.slice(1).forEach((o) => (o.testStatus = "not_tested"))],
    ["test_time", (l) => l.challenge!.sessions!.reverse()],
    ["design", (l) => delete l.challenge!.improve],
    ["design", (l) => delete l.challenge!.constraints],
    ["design", (l) => delete l.challenge!.buildSteps],
  ])("reports %s when that part is missing or wrong", (code, change) => {
    const l = coolLesson();
    change(l);
    expect(codes(l, coolInput)).toEqual([code]);
  });

  it("the linked lessons are 60 minutes each and the short version is 60 minutes with enough time to test", () => {
    const c = cool.lesson.challenge!;
    const minutes = (ids: readonly string[]) => cool.lesson.teachingSequence.filter((s) => ids.includes(s.id)).reduce((n, s) => n + s.minutes, 0);
    expect(c.sessions!.map((s) => minutes(s.stageIds))).toEqual([60, 60]);
    const short = coolLesson();
    delete short.challenge!.sessions;
    short.teachingSequence.forEach((s, i) => (s.minutes = c.shortVersion!.minutes[i]!));
    expect(codes(short, { ...coolInput, durationMinutes: 60 })).toEqual([]);
  });
});

describe("F29: evidence is claimed only for what was tested", () => {
  it("the fan is not tested, and an option without a mark is treated as not tested", () => {
    const l = coolLesson();
    expect(l.decisionMaking.options.map((o) => optionStatus(l, o))).toEqual(["model_test", "model_test", "model_test", "not_tested"]);
    delete l.decisionMaking.options[0]!.testStatus;
    expect(optionStatus(l, l.decisionMaking.options[0]!)).toBe("not_tested");
    expect(optionStatus(heat.lesson, heat.lesson.decisionMaking.options[0]!)).toBeNull();
  });

  it.each(LANGS)("screen, slides, summary and copied text all say so (%s)", (lang) => {
    const t = dictionary(lang);
    const mark = t.results.challenge.status.not_tested;
    const label = exemplarLabel(cool);
    const labels = { theme: "", ability: "", language: "" };
    expect(renderToStaticMarkup(createElement(DecisionWorksheetTab, { lesson: cool.lesson, t: t.results, formLabel: "" }))).toContain(mark);
    expect(renderToStaticMarkup(createElement(PrintSummary, { lesson: cool.lesson, input: coolInput, lang, t: t.results, label, labels }))).toContain(`Kipas tambahan (${mark})`);
    expect(buildSlides(cool.lesson, coolInput, t, label).find((s) => s.id === "decision")!.bullets).toContain(`Kipas tambahan (${mark})`);
    expect(partText(cool.lesson, "summary", t.results, lang, label)).toContain(`Kipas tambahan: ${mark}`);
  });
});

describe("Cool School content safeguards", () => {
  const t = dictionary("ms");
  const guidance = cool.lesson.challenge!.teacherGuidance;

  it("is labelled a previously generated AI draft on SAMPLE curriculum, awaiting expert review", () => {
    expect(exemplarLabel(cool)).toEqual({ origin: "prior_ai_draft" });
    expect(cool.lesson.curriculum.validationStatus).toBe("sample");
    expect(cool.lesson.warnings.join(" ")).toMatch(/Menunggu semakan pakar/);
    expect(cool.lesson.warnings.join(" ")).toMatch(/belum dicuba secara fizikal/);
  });

  it("states no temperature result anywhere", () => {
    expect(JSON.stringify(cool.lesson)).not.toMatch(/\d\s*(°\s*C|darjah)/i);
  });

  it("never gives students the teacher guidance, answers or option analysis", () => {
    const slides = JSON.stringify(buildSlides(cool.lesson, coolInput, t, exemplarLabel(cool)));
    const sheet = renderToStaticMarkup(createElement(StudentWorksheet, { sheet: studentWorksheet(cool.lesson), t: t.results, formLabel: "" }));
    const secret = [
      ...guidance,
      ...cool.lesson.teacherAnswers.flatMap((a) => [a.answer, a.reasoning]),
      ...cool.lesson.decisionMaking.options.flatMap((o) => [o.environmental, o.social, o.economic]),
      ...cool.lesson.rubric.criteria.flatMap((c) => c.levels.map((l) => l.descriptor)),
    ];
    for (const x of secret) {
      expect(slides).not.toContain(x);
      expect(sheet).not.toContain(x);
      expect(partText(cool.lesson, "worksheet", t.results, "ms", exemplarLabel(cool))).not.toContain(x);
    }
    expect(renderToStaticMarkup(createElement(GuideTab, { lesson: cool.lesson, t: t.results }))).toContain("Tiada keputusan yang dijamin");
    expect(partText(cool.lesson, "guide", t.results, "ms", exemplarLabel(cool))).toContain(guidance[0]);
  });

  it("slides follow the lesson: safety before building, hypothesis before the changed model is tested", () => {
    const ids = buildSlides(cool.lesson, coolInput, t, exemplarLabel(cool)).map((s) => s.id);
    expect(ids).toEqual([
      "title", "objectives", "success", "challenge", "stage-engage", "stage-explore",
      "fair-test", "setup", "safety", "build", "thermometer", "test", "record", "design", "hypothesis",
      "stage-explain", "concept", "stage-elaborate", "stage-evaluate", "limits", "decision", "weigh", "think", "worksheet", "homework",
    ]);
  });

  it.each(LANGS)("every field of the challenge has an edit label, and its fixed marks cannot be edited (%s)", (lang) => {
    const edit = dictionary(lang).results.edit;
    const challenge = editableFields(pickSection(cool.lesson, "challenge"), edit, lang);
    expect(challenge.length).toBeGreaterThan(40);
    for (const f of challenge) for (const step of f.path) if (typeof step === "string") expect(Object.keys(edit.fields), step).toContain(step);
    const all = [...challenge, ...editableFields(pickSection(cool.lesson, "decisionMaking"), edit, lang)].map((f) => f.key).join(" ");
    expect(all).not.toMatch(/pathway|testStatus|stageIds/);
  });
});

describe("F30: nothing that worked before changes", () => {
  const record = resolveStandard(2, "f2-haba-suhu", "f2-haba-suhu-2")!;
  const hash = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");

  // Fingerprints taken at 8124882, before T15a. If an ordinary request is changed on purpose, update them with the reason.
  it("a request without a pathway sends the AI exactly what it sent before", () => {
    const prompts: unknown[] = [];
    for (const theme of ["water", "waste", "energy", "biodiversity"] as const) {
      for (const language of ["ms", "en"] as const) {
        const input = { form: 2, topicId: "f2-haba-suhu", learningStandardId: "f2-haba-suhu-2", durationMinutes: 60, theme, proficiency: "mixed", language } as const;
        prompts.push(buildLessonPrompt({ input, record }));
        for (const sectionId of REGENERABLE_SECTIONS) prompts.push(buildRegeneratePrompt({ input, record, sectionId, lesson: heat.lesson }));
      }
    }
    expect(hash(prompts)).toBe("bf76fe9ae0bb06cf5df6b2efa408b94973fdb729b48e0e79482c9a08a25dbd37");
    expect(hash(lessonDraftJsonSchema())).toBe("ab979ce7c7738c18612902b7650f537f9528f13dbbd085e6d19cba15cafd5b59");
    expect(hash(REGENERABLE_SECTIONS.map((s) => sectionJsonSchema(s)))).toBe("424b26bb6d5166eb032b9a93bab11b8e0e20941174d81de1c43633528d590cc2");
  });

  it("only a request with a pathway carries the pathway rules, the challenge and its exemplar", () => {
    const prompt = buildLessonPrompt({ input: { ...coolInput, resources: "essential" }, record });
    expect(prompt.system).toContain(PATHWAY_RULES);
    expect(prompt.exemplarId).toBe("E-04");
    expect(prompt.user).toContain('"pathway":"engineer","resources":"essential"');
    const schema = lessonDraftJsonSchema(true) as { properties: object; required: string[] };
    expect(schema.required).toContain("challenge");
    expect(JSON.stringify(schema)).toContain("testStatus");
  });

  it("the original heat lesson still passes, with no challenge and no marks", () => {
    expect(heat.id).toBe("E-03");
    expect(heat.lesson.challenge).toBeUndefined();
    expect(codes(heat.lesson, heatInput)).toEqual([]);
    expect(heatInput).not.toHaveProperty("pathway");
    const html = renderToStaticMarkup(createElement(DecisionWorksheetTab, { lesson: heat.lesson, t: dictionary("ms").results, formLabel: "" }));
    expect(html).not.toContain("Tidak diuji");
  });

  it("saved lessons with and without a challenge can both be read back", () => {
    const save = (e: typeof heat, id: string) => ({
      id, savedAt: "2026-12-26T10:00:00.000Z", lesson: e.lesson, input: exemplarInput(e), reference: "GS-TEST", label: exemplarLabel(e), edited: [],
    });
    const out = readable([save(heat, "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90"), save(cool, "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b91")]);
    expect(out.damaged).toBe(0);
    expect(out.lessons.some((l) => l.lesson.challenge?.pathway === "engineer")).toBe(true);
  });

  it("without a pathway the service returns the plain sample; with one, a challenge that passes every check", async () => {
    const ask = async (input: LessonInput) => (await (await handleGenerate(post("/api/generate", input), mockProvider)).json()) as GenerateSuccess;
    expect((await ask(heatInput)).lesson.challenge).toBeUndefined();
    const made = await ask({ ...coolInput, durationMinutes: 60 });
    expect(made.origin).toBe("mock");
    expect(made.lesson.challenge?.pathway).toBe("engineer");
    expect(lessonSchema.safeParse(made.lesson).success).toBe(true);
  });

  it("other sections of Cool School can be regenerated, but the challenge itself is refused", async () => {
    const send = (sectionId: string) => handleRegenerate(post("/api/regenerate", { input: coolInput, sectionId, lesson: cool.lesson }), mockProvider);
    expect((await send("decisionMaking")).status).toBe(200);
    expect((await send("challenge")).status).toBe(400);
  });

  it("every teacher printout of both lessons still renders in both languages", () => {
    for (const e of [heat, cool]) for (const lang of LANGS) for (const p of PRINT_PARTS) {
      expect(partText(e.lesson, p, dictionary(lang).results, lang, exemplarLabel(e))).not.toMatch(/undefined|\[object/);
    }
  });
});
