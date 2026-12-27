import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { changeOf, criterionOf, directionOf, DOMAINS, EVIDENCE, OCCASIONS, recordSchema, resultOf, sameScoreGroups, stateOf, summarise, SYNTHETIC_RECORDS, withMark, type Assessment, type Evidence, type Score, type StudentRecord } from "../lib/gsca";
import type { Lang } from "../lib/i18n";
import { DETECTIVES } from "../lib/i18n/detectives";
import { GSCA_TEXT } from "../lib/i18n/gsca";
import { COOL_SCHOOL_JOURNEY, EMPTY_JOURNEY, SHORTAGE_JOURNEY, STAGES } from "../lib/journey";
import { impactInputs, MEASURES } from "../lib/measures";
import { INSTRUMENTS } from "../lib/specialist";

const LANGS: Lang[] = ["ms", "en"];
const make = (scores: (Score | null)[]): Assessment => Object.fromEntries(DOMAINS.map((d, i) => [d, { score: scores[i]!, evidence: scores[i] === null ? [] : [EVIDENCE[d][0] as Evidence] }])) as Assessment;
const student = (pre: (Score | null)[], post: (Score | null)[], id = "S-01", group = 1): StudentRecord => ({ id, group, synthetic: true, pre: make(pre), post: make(post) });
const by = (id: string) => SYNTHETIC_RECORDS.find((r) => r.id === id)!;

describe("F16: GSCA arithmetic against hand-worked cases", () => {
  it("the SPEC example: 9 of 20 is 45%, 13 of 20 is 65%, a change of 20 percentage points, not 44%", () => {
    const r = student([2, 2, 1, 2, 2], [3, 3, 2, 3, 2]);
    expect(resultOf(r.pre)).toMatchObject({ complete: true, total: 9, percent: 45 });
    expect(resultOf(r.post)).toMatchObject({ total: 13, percent: 65 });
    expect(changeOf(r)).toBe(20);
  });

  it("the ends of the scale: all zeros is a real 0%, all fours is 100%", () => {
    expect(resultOf(make([0, 0, 0, 0, 0]))).toMatchObject({ complete: true, total: 0, percent: 0 });
    expect(resultOf(make([4, 4, 4, 4, 4]))).toMatchObject({ total: 20, percent: 100 });
  });

  it("one missing domain gives no total, no percentage and no change; it is never treated as zero", () => {
    const r = student([2, 2, 2, 2, 2], [4, 4, null, 4, 4]);
    expect(resultOf(r.post)).toEqual({ complete: false, assessed: 4, open: ["values"], total: null, percent: null });
    expect(changeOf(r)).toBeNull();
    expect(directionOf(r)).toBe("incomplete");
    expect(directionOf(student([2, 2, 2, 2, 2], [4, 4, 0, 4, 4]))).toBe("improved");
  });

  it("a score without evidence does not count towards a total", () => {
    const [r] = withMark([student([1, 1, 1, 1, 1], [2, 2, 2, 2, 2])], "S-01", "post", "decision", { score: 4, evidence: [] });
    expect(stateOf(r!.post.decision)).toBe("noEvidence");
    expect(resultOf(r!.post).total).toBeNull();
  });

  it("the class: 7 matched of 10, worked by hand, with improvement, no change and decline", () => {
    const s = summarise(SYNTHETIC_RECORDS);
    expect(s).toMatchObject({ students: 10, matched: 7, counts: { improved: 4, same: 1, declined: 2, incomplete: 3 }, planned: 100, assessed: 93 });
    // Matched totals: before 9+5+12+13+5+12+8 = 64; after 13+8+12+11+7+15+7 = 73; each out of 7 x 20.
    expect(s.pre).toBeCloseTo((64 / 140) * 100, 10);
    expect(s.post).toBeCloseTo((73 / 140) * 100, 10);
    expect(s.change).toBeCloseTo((9 / 140) * 100, 10);
    // The average of the domains must rebuild the average total.
    expect(DOMAINS.reduce((n, d) => n + s.domains[d].pre!, 0)).toBeCloseTo(64 / 7, 10);
    expect(DOMAINS.reduce((n, d) => n + s.domains[d].post!, 0)).toBeCloseTo(73 / 7, 10);
  });

  it("incomplete students never move an average", () => {
    const matched = SYNTHETIC_RECORDS.filter((r) => changeOf(r) !== null);
    const { students, assessed, planned, counts, ...averages } = summarise(SYNTHETIC_RECORDS);
    expect([students, assessed, planned, counts.incomplete]).toEqual([10, 93, 100, 3]);
    expect(summarise(matched)).toMatchObject(averages);
    expect(summarise([by("S-05")])).toMatchObject({ matched: 0, pre: null, post: null, change: null });
    expect(summarise([])).toMatchObject({ matched: 0, change: null });
  });

  it("agrees with a plain recount for random classes", () => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (let k = 0; k < 400; k++) {
      const one = () => DOMAINS.map(() => ([0, 1, 2, 3, 4, null] as const)[next(6 + next(8)) % 6] ?? null);
      const records = Array.from({ length: 1 + next(12) }, (_, i) => student(one(), one(), `S-${String(i + 1).padStart(2, "0")}`));
      const s = summarise(records);
      let n = 0, sum = 0;
      for (const r of records) {
        const all = OCCASIONS.map((o) => DOMAINS.map((d) => r[o][d].score));
        if (all.flat().includes(null)) continue;
        n++;
        sum += (all[1]!.reduce<number>((a, b) => a + b!, 0) - all[0]!.reduce<number>((a, b) => a + b!, 0)) * 5;
      }
      expect(s.matched).toBe(n);
      if (n) expect(s.change).toBeCloseTo(sum / n, 9);
      else expect(s.change).toBeNull();
      expect(Object.values(s.counts).reduce((a, b) => a + b, 0)).toBe(records.length);
    }
  });

  it("the proposed criterion counts only assessed students and states the rest", () => {
    expect(criterionOf(SYNTHETIC_RECORDS)).toEqual({ reached: 5, assessed: 8, unknown: 2 });
  });
});

describe("assessment integrity", () => {
  it("students in one group have different scores, and identical ones are flagged", () => {
    for (const o of OCCASIONS) expect(sameScoreGroups(SYNTHETIC_RECORDS, o)).toEqual([]);
    const same = [student([1, 1, 1, 1, 1], [2, 2, 2, 2, 2]), student([1, 0, 1, 1, 1], [2, 2, 2, 2, 2], "S-02")];
    expect(sameScoreGroups(same, "post")).toEqual([1]);
    expect(sameScoreGroups(same, "pre")).toEqual([]);
  });

  it("every level of every domain has its own description, and none rewards equipment", () => {
    for (const lang of LANGS) for (const d of DOMAINS) {
      const w = GSCA_TEXT[lang].domains[d];
      expect(new Set(w.levels).size).toBe(5);
      expect(w.levels.join(" ") + w.task).not.toMatch(/kamera|camera|sensor|logger|pencatat|anemomet|meter cahaya|light meter|digital/i);
    }
    // Level 0 describes something seen, never an absence.
    for (const d of DOMAINS) expect(GSCA_TEXT.en.domains[d].levels[0]).toMatch(/^(Tries|Makes|Present)/);
  });

  it("the evidence named by the owner is all there, and each kind belongs to one domain", () => {
    const all = DOMAINS.flatMap((d) => [...EVIDENCE[d]]);
    expect(new Set(all).size).toBe(all.length);
    expect(all.sort()).toEqual(["communication", "contribution", "design", "evaluation", "explanation", "hypothesis", "interpretation", "observations", "recommendation", "tradeoffs"]);
  });

  it("says what GSCA is not, and claims no effect", () => {
    expect(GSCA_TEXT.ms.status).toMatch(/belum disahkan.*bukan instrumen rasmi KPM.*tidak menggantikan PBD/s);
    expect(GSCA_TEXT.en.status).toMatch(/not been validated.*not an official KPM instrument.*does not replace PBD/s);
    for (const lang of LANGS) expect(JSON.stringify(GSCA_TEXT[lang])).not.toMatch(/proven|terbukti berkesan|significant(ly)? improve/i);
  });
});

describe("privacy", () => {
  it("a record has no place for a name, school or note, and must be marked synthetic", () => {
    const r = SYNTHETIC_RECORDS[0]!;
    expect(recordSchema.safeParse({ ...r, name: "x" }).success).toBe(false);
    expect(recordSchema.safeParse({ ...r, id: "Ali" }).success).toBe(false);
    expect(recordSchema.safeParse({ ...r, synthetic: false }).success).toBe(false);
  });
  it("the screens have no text box, request or storage", () => {
    for (const f of ["Measure", "StudentAssessment", "ActivityCard", "DotRow"])
      expect(readFileSync(`components/${f}.tsx`, "utf8")).not.toMatch(/fetch\(|localStorage|sessionStorage|indexedDB|<textarea|type="text"|<form|sendBeacon/);
  });
});

describe("the journey and T16", () => {
  it("Measure is a stage, and receives pathway, instruments and partner without asking again", () => {
    expect(STAGES.find((s) => s.id === "measure")).toMatchObject({ path: "/measure", status: "demo" });
    const x = impactInputs({ ...COOL_SCHOOL_JOURNEY, partnerId: "SYN-03" });
    expect(x).toMatchObject({
      synthetic: true, students: 30, pathway: "engineerFull", equipmentLevel: "advanced", partnerId: "SYN-03", partnerArrangement: "expertToSchool",
      specialistWanted: ["camera", "loggers", "anemometer", "lightMeter"], specialistRequested: ["camera", "loggers", "anemometer"],
      gsca: { criterion: { reached: 5, assessed: 8, unknown: 2 } },
    });
  });
  it("what nobody measured stays null", () => {
    const x = impactInputs(COOL_SCHOOL_JOURNEY);
    expect([x.activitiesPlanned, x.activitiesConducted, x.netTeacherMinutes, x.equipmentDaysUsed, x.costTotal]).toEqual([null, null, null, null, null]);
    expect(impactInputs(EMPTY_JOURNEY)).toMatchObject({ students: null, gsca: null, partnerId: null });
    expect(MEASURES).toHaveLength(7);
  });
  it("scores are the same whatever equipment the school has", () => {
    expect(impactInputs(COOL_SCHOOL_JOURNEY).gsca).toEqual(impactInputs(SHORTAGE_JOURNEY).gsca);
  });
});

it("Thermal Detectives: the same card in both languages, linked to every domain, with a route without the camera", () => {
  expect(DETECTIVES.ms.parts.map((p) => p.items.length)).toEqual(DETECTIVES.en.parts.map((p) => p.items.length));
  for (const lang of LANGS) {
    const c = DETECTIVES[lang];
    expect(c.gsca.map((x) => x.domain)).toEqual(DOMAINS);
    expect(c.columns).toHaveLength(6);
  }
  expect(DETECTIVES.en.parts[0]!.items[1]).toMatch(/^No camera\?.*not which surface is hot/);
  for (const lang of LANGS) expect(DETECTIVES[lang].picture.stamp).toMatch(/bukan imej terma sebenar|not a real thermal image/);
  expect(DETECTIVES.en.title).toBe("Thermal Detectives: Investigating Heat Patterns in Our School");
  expect(INSTRUMENTS).toContain("camera");
});
