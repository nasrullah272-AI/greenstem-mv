import { describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { ALL_RECORDS } from "../lib/curriculum";
import { CONTEXTS, contextsFor, COOL_SCHOOL, formOf, newBridge, planReady, preparedFor, PROGRAMMES, RESOURCES, usesOf, type Bridge } from "../lib/bridge";
import { BRIDGE_TEXT } from "../lib/i18n/bridge";
import { dictionary } from "../lib/i18n";
import { exemplarInput, packLessons } from "../lib/offline/lessons";
import { buildLessonPrompt } from "../lib/prompts";
import { exemplarsFileSchema } from "../lib/schema";
import { buildSlides } from "../lib/slides";
import { totalMinutes } from "../lib/results";
import { lessonDraftJsonSchema } from "../lib/ai/lesson-json-schema";

const lessons = exemplarsFileSchema.parse(exemplarsJson);
const plain = lessons.find((x) => x.id === COOL_SCHOOL.plain)!;
const eco = lessons.find((x) => x.id === COOL_SCHOOL.programme)!;
const words = (o: unknown): string[] => (typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(words) : []);
const make = (over: Partial<Bridge>): Bridge => ({ ...newBridge("curriculum"), form: 2, topicId: "f2-haba-suhu", context: "energy", ...over });

describe("two ways into one builder (SPEC 18.24)", () => {
  it("every topic has a context, every context a real sample topic, and both are written in both languages", () => {
    const topics = [...new Set(ALL_RECORDS.map((r) => r.topicId))];
    for (const x of topics) expect(contextsFor(x).length).toBeGreaterThan(0);
    for (const c of CONTEXTS)
      for (const x of c.topics) {
        expect(ALL_RECORDS.find((r) => r.topicId === x)!.form).toBe(formOf(x));
        for (const lang of ["ms", "en"] as const) expect(Object.keys(BRIDGE_TEXT[lang].contexts[c.id].links).sort()).toEqual([...c.topics].sort());
      }
  });
  it("a programme is never needed: no and not sure reach the same plan as yes", () => {
    for (const has of ["yes", "no", "unsure"] as const) expect(planReady(make({ has }))).toBe(true);
    expect(planReady(make({ has: null }))).toBe(false);
    expect(planReady({ ...newBridge("programme"), context: "other", topicId: "f1-air-larutan" })).toBe(true);
  });
  it("only what the teacher ticked is used, and only with a programme", () => {
    expect(usesOf(make({ has: "yes", resources: ["records", "partners"] })).map((r) => r.id)).toEqual(["records", "partners"]);
    expect(usesOf(make({ has: "no", resources: ["records"] }))).toEqual([]);
  });
  it("offers a finished lesson only for Cool School's own topic and theme", () => {
    expect(preparedFor(make({ has: "no" }))).toBe("E-04");
    expect(preparedFor(make({ has: "unsure" }))).toBe("E-04");
    expect(preparedFor(make({ has: "yes" }))).toBe("E-05");
    for (const c of CONTEXTS) for (const x of c.topics) if (x !== "f2-haba-suhu") expect(preparedFor(make({ context: c.id, topicId: x, has: "yes" }))).toBeNull();
  });
  it("claims no code, partnership, saving or proof, and says every link is a suggestion", () => {
    for (const lang of ["ms", "en"] as const) {
      const t = BRIDGE_TEXT[lang];
      for (const s of words(t)) expect(s).not.toMatch(/\d+\.\d+\.\d+|save[sd]? time|jimat masa|endorsed|diiktiraf|proven|terbukti|certified|official partner/i);
      expect(t.suggestedNote).toMatch(/DSKP/);
      expect(Object.keys(t.programmes)).toEqual([...PROGRAMMES]);
      expect(Object.keys(t.resourceNames)).toEqual(RESOURCES.map((r) => r.id));
    }
    expect(BRIDGE_TEXT.ms.noProblem).toBe("Tiada masalah, cikgu! Pembelajaran kelestarian masih boleh dirancang berdasarkan konteks sekolah dan sumber yang tersedia.");
  });
});

describe("Cool School: Eco-Schools Energy edition", () => {
  const l = eco.lesson;
  it("keeps the topic, the time and the scientific procedure of the original", () => {
    expect(l.curriculum).toEqual(plain.lesson.curriculum);
    expect(totalMinutes(l)).toBe(120);
    expect(l.teachingSequence.map((s) => s.minutes)).toEqual(plain.lesson.teachingSequence.map((s) => s.minutes));
    expect(l.challenge!.fairTest).toEqual(plain.lesson.challenge!.fairTest);
    expect(l.challenge!.testSteps).toEqual(plain.lesson.challenge!.testSteps);
    expect(l.materialsPreparation.safety).toEqual(plain.lesson.materialsPreparation.safety);
    expect(l.visuals).toEqual(plain.lesson.visuals);
  });
  it("uses the programme in the opening, investigation, assessment and recommendation, not only in its title", () => {
    const stage = (id: string) => JSON.stringify(l.teachingSequence.find((s) => s.id === id));
    expect(stage("engage")).toMatch(/audit/);
    expect(stage("explore")).toMatch(/audit/);
    expect(stage("evaluate")).toMatch(/pelan tindakan/);
    expect(JSON.stringify(l.rubric)).toMatch(/rekod program/);
    expect(l.worksheet.sections.at(-1)!.heading).toMatch(/pelan tindakan/);
    expect(new Set(l.programme!.uses.map((u) => u.stageId)).size).toBeGreaterThanOrEqual(3);
    for (const u of l.programme!.uses) expect(u.without.length).toBeGreaterThan(5);
  });
  it("labels every given record synthetic, on the worksheet and on the slides", () => {
    const records = l.worksheet.sections.flatMap((s) => s.records ?? []);
    expect(records).toHaveLength(2);
    for (const r of records) expect(r.label).toMatch(/SINTETIK/);
    const slides = buildSlides(l, exemplarInput(eco), dictionary("ms"), { origin: "prior_ai_draft" }).filter((s) => s.id.startsWith("given-"));
    expect(slides).toHaveLength(2);
    for (const s of slides) expect(s.subtitle).toMatch(/SINTETIK/);
  });
  it("does not turn model temperatures into electricity savings, or the reference into a partnership", () => {
    expect(l.challenge!.limits[0]).toMatch(/tidak membuktikan penjimatan elektrik/);
    expect(l.programme!.outcomes.environment).toMatch(/tidak membuktikan penjimatan/);
    expect(l.programme!.status).toMatch(/Bukan rakan kongsi/);
    expect(l.programme!.status).toMatch(/tiada sekolah sebenar/);
  });
  it("weighs environmental, social and economic sides in the task and the rubric", () => {
    for (const o of l.decisionMaking.options) expect([o.environmental, o.social, o.economic].every((x) => x.length > 10)).toBe(true);
    expect(JSON.stringify(l.rubric)).toMatch(/alam sekitar, sosial dan ekonomi/);
  });
  it("is in the offline pack beside the original, and never reaches the AI", () => {
    expect(packLessons(exemplarsJson, { production: false }).map((x) => x.exemplar.id)).toEqual(["E-04", "E-05", "E-03"]);
    expect(packLessons(exemplarsJson, { production: true })).toEqual([]);
    expect(JSON.stringify(lessonDraftJsonSchema(true))).not.toMatch(/"programme"|"records"/);
    const record = ALL_RECORDS.find((r) => r.id === l.curriculum.recordId)!;
    const p = buildLessonPrompt({ input: exemplarInput(eco), record });
    expect(p.exemplarId).toBe("E-04");
    expect(p.user).not.toMatch(/SINTETIK|Eco-Schools/);
  });
});
