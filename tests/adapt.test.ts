import { describe, expect, it } from "vitest";
import exemplars from "../data/exemplars.json";
import { ADDED, adaptLesson, changesOf, chosen, DIRECT, directItems, evidenceOf, expertiseFor, KITS, lessonPartOf, NO_PICKS, picksSchema, RECOMMENDED, SUPPORTED, weekAdds, withProgramme, type Picks } from "../lib/adapt";
import { PRINT_PARTS, partText } from "../lib/export";
import { dictionary } from "../lib/i18n";
import { ADAPT_TEXT, PROJECT_ADDS } from "../lib/i18n/adapt";
import { exemplarInput } from "../lib/offline/lessons";
import { newBridge, programmeLines, WEEK_OF } from "../lib/bridge";
import { ARRANGEMENTS } from "../lib/mobilise";
import { WEEKS } from "../lib/project";
import { totalMinutes } from "../lib/results";
import { exemplarsFileSchema, lessonSchema, type Lesson } from "../lib/schema";
import { buildSlides } from "../lib/slides";

const LANGS = ["ms", "en"] as const;
const all = exemplarsFileSchema.parse(exemplars);
const lesson = (id: string) => all.find((e) => e.id === id)!.lesson as Lesson;
const picks = (x: Partial<Picks>): Picks => ({ ...NO_PICKS, ...x });
const FULL = picks({ kits: { camera: "borrow", loggers: "own" }, connect: "expertToSchool" });
const added = (l: Lesson) => JSON.stringify(l).match(/"(KitDirect|KitShare|LocalConnect): /g)?.length ?? 0;

describe("one plan, adapted by the teacher's choices (SPEC 18.30)", () => {
  it.each(SUPPORTED)("%s: nothing chosen gives back the very same lesson", (id) => {
    expect(adaptLesson(lesson(id), id, null)).toBe(lesson(id));
    expect(adaptLesson(lesson(id), id, NO_PICKS)).toBe(lesson(id));
  });
  it.each(SUPPORTED)("%s: equipment and the expert reach the real activities, worksheet and assessment", (id) => {
    const l = adaptLesson(lesson(id), id, FULL);
    const elaborate = l.teachingSequence[3];
    expect(elaborate.studentActions.join()).toMatch(/KitShare: Rakam suhu permukaan.*KitShare: Banding graf pencatat data.*LocalConnect: Bentangkan dapatan awal/);
    // Straight after the test it belongs to, not at the end of the list.
    expect(elaborate.studentActions.findIndex((x) => x.includes("Rakam suhu permukaan"))).toBe(elaborate.studentActions.findIndex((x) => x.startsWith("Ujian 2")) + 1);
    expect(l.materialsPreparation.materials.join()).toMatch(/kamera terma.*pencatat data suhu.*milik sekolah/);
    expect(l.challenge!.testSteps.filter((x) => ADDED.test(x))).toHaveLength(2);
    expect(l.worksheet.sections.slice(lesson(id).worksheet.sections.length).map((s) => s.heading.split(":")[0])).toEqual(["KitShare", "KitShare", "LocalConnect"]);
    expect(l.formativeAssessment.filter((x) => ADDED.test(x.method))).toHaveLength(3);
  });
  it.each(SUPPORTED)("%s: curriculum, objectives, fair test, rubric and time do not change, and the original is not touched", (id) => {
    const before = JSON.stringify(lesson(id));
    for (const connect of [null, ...ARRANGEMENTS]) {
      const l = adaptLesson(lesson(id), id, picks({ kits: { camera: "borrow", loggers: "borrow", anemometer: "borrow" }, connect }));
      for (const k of ["curriculum", "objectives", "successCriteria", "rubric", "esdCompetencies", "decisionMaking", "teacherAnswers"] as const) expect(l[k]).toEqual(lesson(id)[k]);
      expect(l.challenge!.fairTest).toEqual(lesson(id).challenge!.fairTest);
      expect(totalMinutes(l)).toBe(120);
    }
    expect(JSON.stringify(lesson(id))).toBe(before);
  });
  it("a visit is a separate session with its own time, before, during and after", () => {
    const l = adaptLesson(lesson("E-04"), "E-04", picks({ connect: "schoolToExpert" }));
    expect(l.enrichment!.time).toMatch(/90 minit di tapak, tidak termasuk perjalanan. Pelajaran 120 minit tidak berubah/);
    expect([l.enrichment!.before.length, l.enrichment!.during.length, l.enrichment!.after.length]).toEqual([2, 3, 3]);
    expect(l.enrichment!.instead).toBeTruthy();
  });
  it("the programme edition keeps its programme, and a visit reports back to it", () => {
    const l = adaptLesson(lesson("E-05"), "E-05", picks({ connect: "schoolToExpert" }));
    expect(l.programme).toEqual(lesson("E-05").programme);
    expect(l.enrichment!.after.at(-1)).toContain(lesson("E-05").programme!.name);
  });
  it("removing one choice removes only its own lines, and revisiting never doubles them", () => {
    const both = adaptLesson(lesson("E-04"), "E-04", FULL);
    expect(JSON.stringify(adaptLesson(lesson("E-04"), "E-04", FULL))).toBe(JSON.stringify(both));
    const without = JSON.stringify(adaptLesson(lesson("E-04"), "E-04", { ...FULL, kits: { loggers: "own" } }));
    expect(without).not.toMatch(/kamera terma/i);
    expect(without).toMatch(/pencatat data/);
    expect(without).toMatch(/LocalConnect: Bentangkan/);
    expect(added(adaptLesson(lesson("E-04"), "E-04", NO_PICKS))).toBe(0);
  });
  it("a teacher's own edit stays, even when the line a template follows was rewritten", () => {
    const mine = structuredClone(lesson("E-04"));
    mine.teachingSequence[3].studentActions[1] = "Ayat guru sendiri.";
    const l = adaptLesson(mine, "E-04", FULL);
    expect(l.teachingSequence[3].studentActions).toContain("Ayat guru sendiri.");
    expect(l.teachingSequence[3].studentActions.join()).toMatch(/Rakam suhu permukaan/);
  });
  it("KitDirect: a substitute replaces the item, a missing one is marked, an unused option is explained", () => {
    const m = adaptLesson(lesson("E-04"), "E-04", picks({ direct: { thermometers: "instead", boxes: "need", foil: "skip" } })).materialsPreparation;
    expect(m.materials).toContain("KitDirect: 6 termometer bagi 3 kumpulan yang lebih besar");
    expect(m.materials.join()).toMatch(/KitDirect: 12 kotak.*belum ada/);
    expect(m.materials.join()).not.toMatch(/Kerajang/);
    expect(m.preparation.join()).toMatch(/Bentuk 3 kumpulan.*Pilihan bumbung pemantul tidak diuji/);
  });
  it("every KitDirect item finds its own line in both prepared lessons", () => {
    for (const id of SUPPORTED) for (const d of DIRECT) expect(lesson(id).materialsPreparation.materials.filter((x) => d.line.test(x)), `${id} ${d.key}`).toHaveLength(1);
  });
  it("a lesson with no template is not rewritten: it gets labelled guidance, and its own materials still answer", () => {
    const own = lesson("E-03");
    const l = adaptLesson(own, "AB12", { ...FULL, direct: { m0: "need" } });
    expect(l.teachingSequence).toEqual(own.teachingSequence);
    expect(l.worksheet).toEqual(own.worksheet);
    expect(l.manual).toHaveLength(3);
    expect(l.materialsPreparation.materials[0]).toMatch(/^KitDirect: .*belum ada/);
    expect(directItems(own, "ms")[0]).toMatchObject({ purpose: null, essential: null });
  });
  it("print, copy and slides all carry the adapted plan", () => {
    const e = all.find((x) => x.id === "E-04")!;
    const l = adaptLesson(lesson("E-04"), "E-04", picks({ kits: { camera: "borrow" }, connect: "schoolToExpert" }));
    const t = dictionary("ms");
    const label = { origin: "mock" } as const;
    const text = Object.fromEntries(PRINT_PARTS.map((p) => [p, partText(l, p, t.results, "ms", label)]));
    expect(text.guide).toMatch(/KitShare: Rakam suhu permukaan/);
    expect(text.guide).toMatch(/LOCALCONNECT · Sesi pengayaan/);
    expect(text.summary).toMatch(/YANG DISESUAIKAN/);
    expect(text.worksheet).toMatch(/KitShare: Suhu permukaan[\s\S]*LocalConnect: Pemerhatian semasa lawatan/);
    const slides = buildSlides(l, exemplarInput(e), t, label).map((s) => s.id);
    expect(slides).toEqual(expect.arrayContaining(["added-elaborate", "added-evaluate", "visit-before", "visit-during", "visit-after"]));
    expect(buildSlides(lesson("E-04"), exemplarInput(e), t, label).some((s) => /added|visit/.test(s.id))).toBe(false);
  });
  it("the parts of an adapted copy can never be saved or accepted from the AI", () => {
    expect(lessonSchema.safeParse(adaptLesson(lesson("E-04"), "E-04", FULL)).success).toBe(false);
    expect(lessonSchema.safeParse(lesson("E-04")).success).toBe(true);
    expect(picksSchema.safeParse({ ...FULL, school: "x" }).success).toBe(false);
  });
});

describe("the four-week project adapts too", () => {
  it("a visit goes into week 3, prepared in week 2 and used in week 4, with no extra week and its time stated", () => {
    const p = picks({ connect: "schoolToExpert" });
    expect(weekAdds(p, "investigate", "ms").students.every((x) => x.includes("Sebelum lawatan"))).toBe(true);
    const w3 = weekAdds(p, "innovate", "ms");
    expect(w3.students.join()).toMatch(/Semasa lawatan.*Selepas lawatan/);
    expect(w3.teacher.join()).toMatch(/90 minit tambahan.*Tiada minggu ditambah/);
    expect(weekAdds(p, "communicate", "ms").students).toHaveLength(1);
    expect(WEEKS).toHaveLength(4);
  });
  it("a borrowed kit is used only in the weeks it is at school", () => {
    for (const lang of LANGS) for (const k of KITS) for (const w of WEEKS) if (PROJECT_ADDS[lang][k][w.id]?.equipment) expect(w.kit).toBe("here");
  });
  it("Week 2's lesson takes the project's equipment but not its expert", () => expect(chosen(lessonPartOf(FULL)!)).toEqual(["camera", "loggers"]));
  it("both languages say the same things", () => {
    for (const id of [...KITS, ...ARRANGEMENTS]) {
      const shape = (l: "ms" | "en") => Object.fromEntries(Object.entries(PROJECT_ADDS[l][id]).map(([w, x]) => [w, Object.fromEntries(Object.entries(x!).map(([k, v]) => [k, v!.length]))]));
      expect(shape("en"), id).toEqual(shape("ms"));
    }
  });
});

describe("recommendations and review", () => {
  it("no airflow question, so no anemometer; the reason and the limits are given", () => {
    expect(RECOMMENDED).toEqual(["camera", "loggers"]);
    for (const l of LANGS) {
      expect(ADAPT_TEXT[l].kits.camera.limit).toMatch(/permukaan|surface/);
      expect(ADAPT_TEXT[l].kits.camera.limit).toMatch(/elektrik|electricity/);
      for (const k of KITS) expect(ADAPT_TEXT[l].kits[k].instead).toBeTruthy();
    }
  });
  it("expertise follows the topic", () => {
    expect([expertiseFor("energy", "f2-haba-suhu"), expertiseFor("energy", "x"), expertiseFor("water", "x"), expertiseFor("biodiversity", "x"), expertiseFor("waste", "x")]).toEqual(["building", "energy", "water", "ecology", "waste"]);
  });
  it("evidence stays inside PBD: no score, no level, and it matches the changes shown", () => {
    for (const l of LANGS) {
      expect(evidenceOf(FULL, l).map((e) => e.id)).toEqual(["camera", "loggers", "expertToSchool"]);
      expect(JSON.stringify(ADAPT_TEXT[l].evidence)).not.toMatch(/GSCA|skor|score|TP\d/);
    }
    expect(changesOf(FULL, "ms", "lesson").map((c) => c.id)).toEqual(["camera", "loggers", "expertToSchool", "evidence"]);
  });
});

describe("the school's programme stays with the plan (SPEC 18.32)", () => {
  const b = { ...newBridge("programme"), context: "energy" as const, topicId: "f2-haba-suhu", form: 2 as const, activity: "Rondaan tenaga", resources: ["records" as const, "partners" as const] };
  it("puts what the school has into named stages, in the lesson's language, and leaves the original alone", () => {
    const before = JSON.stringify(lesson("E-05"));
    const l = withProgramme(lesson("E-05"), programmeLines(b, "f2-haba-suhu", "ms"));
    expect(l.teachingSequence[0].studentActions.filter((x) => x.startsWith("Program sekolah: "))).toHaveLength(2);
    expect(l.teachingSequence[4].studentActions.at(-1)).toMatch(/^Program sekolah: Bentangkan/);
    expect(totalMinutes(l)).toBe(120);
    expect(JSON.stringify(lesson("E-05"))).toBe(before);
  });
  it("says nothing without a programme, or for another topic", () => {
    expect(programmeLines({ ...b, has: "no" }, "f2-haba-suhu", "ms")).toEqual({});
    expect(programmeLines(b, "f1-air-larutan", "ms")).toEqual({});
    expect(withProgramme(lesson("E-04"), {})).toBe(lesson("E-04"));
  });
  it("every stage has its project week", () => expect(Object.values(WEEK_OF).sort()).toEqual(["communicate", "discover", "innovate", "investigate", "investigate"]));
});
