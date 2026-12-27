import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { checkLesson } from "../lib/checks";
import { allLists } from "../lib/curriculum";
import type { FormValues } from "../lib/form";
import { format, type Lang } from "../lib/i18n";
import { JOURNEY_TEXT } from "../lib/i18n/journey";
import { SHORTAGE_JOURNEY, EMPTY_JOURNEY, STAGES } from "../lib/journey";
import { OFFLINE_PAGES } from "../lib/offline/config";
import { exemplarInput } from "../lib/offline/lessons";
import { loadStandards, loadTopics } from "../lib/offline/lists";
import { packSchema } from "../lib/offline/pack";
import { assess, missingAnswers, OPTIONS, QUESTIONS, RECOMMENDATION_IDS, RULES, type Answers, type Overrides, type Readiness } from "../lib/readiness";
import { exemplarsFileSchema } from "../lib/schema";

const LANGS: Lang[] = ["ms", "en"];
const heat = SHORTAGE_JOURNEY.classInfo!;
const demo = SHORTAGE_JOURNEY.answers;
const other: FormValues = { ...heat, topicId: "f2-ekosistem", learningStandardId: "f2-ekosistem-1" };
const run = (info: FormValues, a: Answers, o: Overrides = {}) => assess(info, a, o)!;
const chosen = (r: Readiness) => Object.fromEntries(RECOMMENDATION_IDS.map((id) => [id, r.recommendations[id].chosen]));

/** Every yes/no and multiple-choice answer, with times, class sizes and counts on both sides of each threshold. */
function* everyCase(): Generator<[FormValues, Answers]> {
  const q = QUESTIONS;
  for (const durationMinutes of ["30", "59", "60", "119", "120"])
    for (const proficiency of ["low", "mixed", "high"] as const)
      for (const pathway of q.pathway) for (const sensors of q.sensors) for (const preparation of q.preparation)
        for (const when of q.when) for (const internet of q.internet) for (const experience of q.experience)
          for (const helper of q.helper) for (const needs of q.needs) {
            const shared = { pathway, sensors, preparation, when, internet, experience, helper, needs };
            for (const [students, thermometers, boxes] of [[30, 12, 12], [30, 8, 0], [30, 6, 12], [30, 1, 0], [4, 2, 2], [60, 15, 3]] as const)
              yield [{ ...heat, durationMinutes, proficiency }, { ...shared, students, thermometers, boxes }];
            for (const basics of q.basics) yield [{ ...other, durationMinutes, proficiency }, { ...shared, students: 30, basics }];
          }
}

describe("F14, F31: Classroom Readiness", () => {
  it("every combination of answers gives eight recommendations with a reason in both languages, and no score", () => {
    let cases = 0;
    const problems = new Set<string>();
    for (const [info, a] of everyCase()) {
      cases++;
      const r = run(info, a);
      for (const id of RECOMMENDATION_IDS) {
        const x = r.recommendations[id];
        if (!x.options.includes(x.recommended) || x.overridden || x.reasons.length === 0 || x.warnings.length > 0) problems.add(`${id} ${x.recommended}`);
        for (const lang of LANGS) {
          const w = JOURNEY_TEXT[lang].recommendations[id];
          if (!w.options[x.recommended]) problems.add(`${lang} ${id}: no name for ${x.recommended}`);
          for (const reason of x.reasons) {
            const text = w.reasons[reason.key];
            if (!text || /[{}]|undefined|NaN/.test(format(text, reason.values ?? {}))) problems.add(`${lang} ${id}: reason ${reason.key}`);
          }
        }
      }
      if (Object.keys(r).sort().join() !== "arrangement,gaps,justification,recommendations,specialist") problems.add("something other than recommendations");

      // Numbers: enough thermometers for the arrangement, unless the reason says they must be obtained first.
      const n = r.arrangement;
      if (n) {
        const reason = r.recommendations.grouping.reasons[0]!.key;
        const mustObtain = reason === "arrange" || reason === "cannotMeasure";
        if (n.thermometers.short > 0 !== mustObtain) problems.add(`shortage does not match reason ${reason}`);
        if (r.recommendations.grouping.chosen !== "classTest" && n.size > RULES.largestGroup) problems.add("group too large");
        if (n.thermometers.need < 2 || n.controls < 1) problems.add("no control model");
      }
      // Asset First, Purchase Last: a purchase only for a real shortage, sharing only for specialist items.
      const source = r.recommendations.source.recommended;
      if (n && source === "kitDirect" && n.thermometers.short === 0) problems.add("purchase without a shortage");
      if (source === "kitShare") problems.add("sharing recommended for basic equipment");
    }
    expect([...problems]).toEqual([]);
    expect(cases).toBeGreaterThan(75_000);
  });

  it("asks before it advises: nothing is assumed while an answer is missing", () => {
    expect(assess(null, {})).toBeNull();
    expect(missingAnswers(null, {})[0]).toBe("class");
    for (const key of Object.keys(demo) as (keyof Answers)[]) expect(assess(heat, { ...demo, [key]: undefined }), key).toBeNull();
    for (const students of [0, 61, 7.5, NaN]) expect(assess(heat, { ...demo, students })).toBeNull();
    for (const durationMinutes of ["", "29", "121", "abc"]) expect(assess({ ...heat, durationMinutes }, demo)).toBeNull();
  });

  it("every option of every recommendation can be chosen instead, and stays the teacher's choice", () => {
    const base = run(heat, demo);
    for (const id of RECOMMENDATION_IDS) {
      for (const option of base.recommendations[id].options) {
        const x = assess(heat, demo, { [id]: option } as Overrides, "frequent")!.recommendations[id];
        for (const w of x.warnings) for (const lang of LANGS) expect(JOURNEY_TEXT[lang].recommendations[id].warnings?.[w.key]).toBeTruthy();
        expect(x.chosen).toBe(option);
        expect(x.recommended).toBe(base.recommendations[id].recommended);
        expect(x.overridden).toBe(option !== x.recommended);
      }
    }
  });

  it("an override that no longer fits the class is ignored", () => {
    const r = run({ ...heat, durationMinutes: "45" }, demo, { grouping: "shared" });
    expect(r.recommendations.pathway.chosen).toBe("explore");
    expect(r.recommendations.grouping.options).not.toContain("shared");
    expect(r.recommendations.grouping.overridden).toBe(false);
  });

  it("the challenge is never lowered because of the teacher's experience, equipment or helper", () => {
    for (const experience of QUESTIONS.experience) for (const thermometers of [0, 2, 12]) for (const helper of QUESTIONS.helper) {
      expect(run(heat, { ...demo, experience, thermometers, helper }).recommendations.pathway.recommended).toBe("engineerFull");
    }
  });

  it("the wording claims no score, safety, approval, saving or existing service", () => {
    for (const lang of LANGS) {
      const t = JOURNEY_TEXT[lang];
      const all = JSON.stringify({ ...t, judge: [] }); // "Only you can judge" names safety on purpose
      expect(all).not.toMatch(/\d+\s*%|menjimatkan|jimat masa|saves? time|time saving|reduces? (the )?workload|mengurangkan beban/i);
      expect(all).not.toMatch(/\b(is|are) (ready|safe|compliant|approved)\b/i);
      expect(t.recommendations.source.options.kitShare).toMatch(/cadangan|proposed/);
      expect(t.recommendations.source.options.kitDirect).toMatch(/cadangan|proposed/);
      expect(t.draft).toMatch(/Tiada skor|no score/);
      for (const key of ["timeEnough", "helper", "premade"]) expect(t.recommendations.preparation.reasons[key]).toMatch(/belum diukur|not measured/);
    }
  });

  it("both languages have the same options and reasons, and every option the rules use has a name", () => {
    for (const id of RECOMMENDATION_IDS) {
      const [ms, en] = LANGS.map((l) => JOURNEY_TEXT[l].recommendations[id]);
      expect(Object.keys(ms!.options)).toEqual([...OPTIONS[id]]);
      expect(Object.keys(en!.options)).toEqual([...OPTIONS[id]]);
      expect(Object.keys(en!.reasons)).toEqual(Object.keys(ms!.reasons));
    }
  });
});

describe("the Cool School scenario: Asset First, Purchase Last", () => {
  it("8 thermometers instead of 12: regrouping keeps six groups and needs no purchase", () => {
    const r = run(heat, demo);
    expect(chosen(r)).toEqual({
      pathway: "engineerFull", grouping: "shared", resources: "essential", source: "substitute",
      preparation: "premade", support: "independent", learning: "support", delivery: "offline",
    });
    expect(r.arrangement).toEqual({
      groups: 6, size: 5, controls: 2, ideal: 12,
      thermometers: { have: 8, need: 8, short: 0 }, boxes: { have: 0, need: 8, short: 8 },
    });
  });

  it("the teacher insists on a control for each group: the shortage appears and KitDirect is proposed", () => {
    const r = run(heat, demo, { grouping: "own" });
    expect(r.arrangement!.thermometers).toEqual({ have: 8, need: 12, short: 4 });
    expect(r.recommendations.source.recommended).toBe("kitDirect");
  });

  it("choosing sensors never hides an essential gap: both are listed, essential first", () => {
    const r = run(heat, demo, { resources: "enhanced", grouping: "own" });
    expect(r.recommendations.source.recommended).toBe("kitDirect");
    expect(r.recommendations.source.reasons.map((x) => x.key)).toContain("sensorsLater");
    expect(r.gaps).toEqual([
      { item: "thermometers", tier: "essential", short: 4 }, { item: "boxes", tier: "essential", short: 12 }, { item: "sensors", tier: "optional", short: null },
    ]);
    // Only when nothing essential is missing does the specialist item lead.
    expect(run(heat, { ...demo, boxes: 8 }, { resources: "enhanced" }).recommendations.source).toMatchObject({ recommended: "kitShare", reasons: [{ key: "specialist" }] });
  });

  it("a loan or purchase beyond the asset-first advice waits for a reason, then stays marked", () => {
    const enough = { ...demo, thermometers: 12, boxes: 12 };
    const waiting = run(heat, enough, { source: "kitDirect" });
    expect(waiting.recommendations.source).toMatchObject({ chosen: "assets", pending: "kitDirect" });
    expect(waiting.justification).toBeNull();
    const given = assess(heat, enough, { source: "kitDirect" }, "unreliable")!;
    expect(given.recommendations.source).toMatchObject({ chosen: "kitDirect", overridden: true, warnings: [{ key: "assetsEnough" }] });
    expect(given.justification).toBe("unreliable");
    // A real shortage needs no such reason, and a leftover reason is not shown.
    expect(assess(heat, demo, { grouping: "own", source: "kitShare" }, "frequent")).toMatchObject({ justification: null, recommendations: { source: { chosen: "kitShare" } } });
  });

  it("choices that do not fit the class are allowed, with a warning", () => {
    const short = { ...heat, durationMinutes: "40" };
    expect(run(short, demo, { pathway: "engineerFull" }).recommendations.pathway).toMatchObject({ chosen: "engineerFull", warnings: [{ key: "tooShort", values: { minutes: 40, needed: 120 } }] });
    expect(run(heat, demo, { grouping: "own" }).recommendations.grouping.warnings).toEqual([{ key: "createsShort", values: { short: 4 } }]);
    expect(run(heat, demo, { grouping: "own", source: "assets" }).recommendations.source.warnings).toEqual([{ key: "stillShort", values: undefined }]);
    expect(run(heat, demo, { delivery: "online" }).recommendations.delivery.warnings).toHaveLength(1);
    expect(RECOMMENDATION_IDS.flatMap((id) => run(heat, demo).recommendations[id].warnings)).toEqual([]);
  });

  it("models kept from last time remove the need for ready-made ones", () => {
    expect(run(heat, { ...demo, boxes: 8 }).recommendations.preparation).toMatchObject({ recommended: "self", reasons: [{ key: "kept" }] });
  });

  it("the short version says that it moves work to the teacher", () => {
    expect(run({ ...heat, durationMinutes: "60" }, demo).recommendations.preparation.reasons.map((x) => x.key)).toContain("shortMovesWork");
  });

  it("two thermometers this week give one class test; later, the missing ones are obtained first", () => {
    expect(run(heat, { ...demo, thermometers: 2, when: "thisWeek" }).recommendations.grouping.recommended).toBe("classTest");
    expect(run(heat, { ...demo, thermometers: 2 }).arrangement!.thermometers.short).toBe(6);
  });
});

describe("F33: one journey, online and offline", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("has the eight stages in order; unbuilt ones have no link", () => {
    expect(STAGES.map((s) => s.id)).toEqual(["identify", "assess", "plan", "mobilise", "connect", "deliver", "measure", "improve"]);
    for (const s of STAGES) {
      expect(s.path === null).toBe(s.status === "notBuilt");
      if (s.path) expect(OFFLINE_PAGES).toContain(s.path.split("#")[0]);
    }
    expect(EMPTY_JOURNEY).toMatchObject({ classInfo: null, answers: {}, overrides: {}, justification: null, step: 0, partnerId: null, example: false });
  });

  it("the offline pack carries the topic lists; production carries no sample record", () => {
    const lists = allLists({ allowSample: true });
    expect(lists).toHaveLength(6);
    expect(lists.find((l) => l.form === 2 && l.lang === "ms")!.standards["f2-haba-suhu"]).toHaveLength(2);
    expect(allLists({ allowSample: false }).flatMap((l) => l.topics)).toEqual([]);
  });

  it("code that runs in the browser does not carry the curriculum records", () => {
    for (const f of ["lib/schema.ts", "lib/curriculum-lists.ts", "lib/offline/lists.ts", "lib/readiness.ts", "components/ReadinessForm.tsx", "components/LessonForm.tsx", "lib/mobilise.ts", "components/Mobilise.tsx"]) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/from "[^"]*\/curriculum"/);
    }
  });

  it("content downloaded before T15b is still accepted", () => {
    const old = { version: "aaaaaaaaaaaa", commit: "x", builtAt: "2026-12-26T00:00:00Z", pages: ["/"], files: [], lessons: [] };
    expect(packSchema.safeParse(old).success).toBe(true);
    expect(packSchema.safeParse({ ...old, curriculum: allLists({ allowSample: true }) }).success).toBe(true);
  });

  it("a failed list request without downloaded content is reported, not hidden", async () => {
    vi.stubGlobal("fetch", async () => Promise.reject(new Error("offline")));
    await expect(loadTopics(2, "ms")).rejects.toThrow();
    await expect(loadStandards(2, "f2-haba-suhu", "ms")).rejects.toThrow();
  });
});

it("a full sentence of a teacher's answer on the worksheet is caught, not only the whole answer", () => {
  const cool = exemplarsFileSchema.parse(exemplarsJson)[1]!;
  const lesson = structuredClone(cool.lesson);
  expect(checkLesson(lesson, exemplarInput(cool))).toEqual([]);
  const sentence = lesson.teacherAnswers.flatMap((a) => a.answer.split(/[.!?]\s+/)).find((s) => s.length > 60)!;
  lesson.worksheet.sections[5]!.prompts[0] = `Baca: ${sentence}.`.slice(0, 300);
  expect(checkLesson(lesson, exemplarInput(cool)).map((f) => f.code)).toEqual(["worksheet_answers"]);
});
