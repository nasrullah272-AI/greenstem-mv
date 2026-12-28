import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Dashboard from "../components/government/Dashboard";
import { beforeOf, CONFIRMED, GATES, RISKS, ROLES } from "../lib/governance";
import { growthPath } from "../lib/growth";
import type { Lang } from "../lib/i18n";
import { GROWTH_TEXT } from "../lib/i18n/growth";
import { PILOT_TEXT } from "../lib/i18n/pilot";
import { SCALE_TEXT } from "../lib/i18n/scale";
import { VALUE_TEXT } from "../lib/i18n/value";
import { VIEWS, WORKSPACE_TEXT } from "../lib/i18n/workspace";
import { DETAIL, DIMENSIONS, INDICATOR_IDS, INDICATORS, learningOf, MAIN, PILOT_CAPACITY, PILOT_GROUPS, pilotSchema, problemsIn, reached, resultsOf, TRIAL } from "../lib/performance";
import { DELAY, LONGEST, schedule } from "../lib/schedule";
import * as sim from "../lib/scenario";
import { SCALE_QUESTIONS, SETUPS, sideOf } from "../lib/whatif";
import { BASELINE, breakEven, costOf, PILOT } from "../lib/value";

const LANGS: Lang[] = ["ms", "en"];
const SCREENS = ["components/Decide.tsx", ...readdirSync("components/government").map((f) => `components/government/${f}`)];
const code = SCREENS.map((f) => readFileSync(f, "utf8")).join("\n");

describe("Government Workspace (SPEC 18.27): the real position", () => {
  it("opens on the actual position, and the scenario needs a press", () => {
    expect(VIEWS).toHaveLength(4);
    expect(code).toMatch(/useState<View>\("overview"\)/);
    expect(code).toMatch(/\[sim, setSim\] = useState\(false\)/);
    for (const l of LANGS) {
      const f = WORKSPACE_TEXT[l].real.facts.map(([x]) => x);
      expect(f.slice(0, 3)).toEqual([String(PILOT.schools), String(PILOT.pupils), "RM50,000"]);
    }
    expect(WORKSPACE_TEXT.en.real.title).toBe("The proposed pilot has not commenced");
  });
  it("nine indicators first, five more for equipment, across all five dimensions, with the owner's targets", () => {
    expect([MAIN.length, DETAIL.length]).toEqual([9, 5]);
    for (const d of DIMENSIONS) expect(MAIN.some((i) => INDICATORS[i].dimension === d), d).toBe(true);
    expect(MAIN.map((i) => INDICATORS[i].target)).toEqual([null, 30, 70, 95, 100, 95, 98, 99, 50000]);
    for (const l of LANGS) for (const i of INDICATOR_IDS) expect(WORKSPACE_TEXT[l].indicators[i].source).toBeTruthy();
  });
  it("learning: baseline, result and target are all open, in the owner's words", () => {
    const t = WORKSPACE_TEXT.en;
    expect([t.perf.baselineNone, t.perf.actualNone, t.indicators.competency.target, t.indicators.competency.source]).toEqual(["Not yet established", "Not yet measured", "To be agreed following instrument validation and baseline assessment", "Matched PBD learning evidence mapped to selected ESD competencies"]);
    expect(reached("competency", 99)).toBeNull();
  });
  it("the dashboard shows planned figures as planned: five budget parts add to RM50,000, and unmeasured gauges are empty", () => {
    const b = PILOT.budget;
    expect(b.kitShare + b.kitDirect + (b.operator + b.maintenance) + (b.training + b.platform) + b.evaluation + (b.consumables + b.contingency)).toBe(PILOT.ceiling);
    const c = costOf("pool", sim.ASSUMPTIONS, 1);
    expect(c.service + c.equipment + c.basic + c.consumables + c.maintenance).toBe(sim.YEAR_ONE);
    expect(c.delivery).toBe(0);
    expect(renderToStaticMarkup(createElement(Dashboard, { lang: "en", shown: { kind: "none", results: {}, learning: null, prep: null } })).match(/data-arc/g)).toHaveLength(2);
  });
  it("no overall score, no red or amber limit, nothing sent or stored", () => {
    expect(code).not.toMatch(/composite|overallScore|amber|bg-red|fetch\(|localStorage|sessionStorage|indexedDB|<form|sendBeacon/i);
  });
  it("two kits: all six possible loans are taken, with none to spare, and no advice to create demand", () => {
    expect(PILOT_CAPACITY).toEqual({ slots: 6, needed: 6, met: 6, short: 0, utilisation: 100 });
    expect(WORKSPACE_TEXT.en.perf.usage.never).toMatch(/do not generate requests/);
    expect(WORKSPACE_TEXT.ms.perf.usage.never).toMatch(/jangan jana permintaan/);
    for (const l of LANGS) expect(WORKSPACE_TEXT[l].perf.usage.doItems).toHaveLength(4);
  });
});

describe("the 1,500-school scenario", () => {
  it("adds up, and its costs are the unchanged simulator's", () => {
    expect([sim.SCHOOLS, sim.HUBS, sim.KITS, sim.SLOTS, sim.MET, sim.STUDENTS]).toEqual([1500, 75, 225, 2025, 1440, 45000]);
    expect(sim.YEAR_ONE).toBe(3637500);
    expect(sim.COSTS[1]!.totals).toEqual([13500000, 10687500, 17250000]);
    expect(sim.AREAS.map((a) => sim.areaShare(a).toFixed(1))).toEqual(["98.0", "97.0", "87.1"]);
    expect([sim.RESULTS.fulfilment, sim.RESULTS.utilisation!.toFixed(1)]).toEqual([96, "71.1"]);
    for (const [id, v] of Object.entries(sim.TRENDS)) expect([v.length, v.at(-1)], id).toEqual([4, sim.RESULTS[id as sim.TrendId]]);
    for (const a of sim.AREAS) expect(a.onTarget).toBeLessThanOrEqual(a.hubs);
  });
  it("carries the owner's label and names no programme, company or ministry", () => {
    expect(WORKSPACE_TEXT.en.sim.label).toBe("Illustrative simulation — not actual programme performance.");
    expect(WORKSPACE_TEXT.en.sim.name).toBe("1,500 schools — illustrative scale scenario");
    expect(code).toMatch(/\{sim && <SimulationBanner/);
    for (const l of LANGS) expect(JSON.stringify([WORKSPACE_TEXT[l].sim, WORKSPACE_TEXT[l].overview, SCALE_TEXT[l]])).not.toMatch(/Duta Guru|PETRONAS|KPM|\bMOE\b|SMK|SK /);
    expect(readFileSync("lib/scenario.ts", "utf8")).not.toMatch(/Duta Guru|PETRONAS|KPM|SMK/);
  });
});

describe("Update Pilot Data", () => {
  it("the invented example is valid and gives these results", () => {
    expect(problemsIn(TRIAL)).toEqual({});
    const r = resultsOf(TRIAL);
    expect([r.prepTime, r.utilisation!.toFixed(1), r.fulfilment, r.onTime!.toFixed(1), r.functional, r.inventory, r.spend]).toEqual([25, "100.0", 100, "83.3", 100, 98.75, 47200]);
    expect(r.competency).toBeUndefined();
    expect([reached("prepTime", 25), reached("spend", 47200), reached("spend", 50001), reached("onTime", 95)]).toEqual([false, true, false, true]);
    expect(learningOf(TRIAL).rows.map((x) => x.points.toFixed(1))).toEqual(["34.5", "25.0", "27.4"]);
  });
  it("refuses impossible counts and has no place for a name", () => {
    expect(problemsIn({ ...TRIAL, matched: 91 }).matched).toBe("sampled");
    expect(problemsIn({ ...TRIAL, fulfilled: 7 }).fulfilled).toBe("requests");
    expect(problemsIn({ ...TRIAL, spend: NaN }).spend).toBe("number");
    expect(pilotSchema.safeParse({ ...TRIAL, school: "x" }).success).toBe(false);
    expect(PILOT_GROUPS.flatMap((g) => [...g.fields]).sort()).toEqual(Object.keys(TRIAL).sort());
  });
  it("hides a very small group, and gives no figure where nothing was counted", () => {
    const small = { ...TRIAL, matched: 4, systemsBefore: 1, systemsAfter: 2, criticalBefore: 1, criticalAfter: 2, integratedBefore: 1, integratedAfter: 2 };
    expect(learningOf(small)).toMatchObject({ hidden: true, rows: [] });
    expect(resultsOf({ ...TRIAL, requests: 0, fulfilled: 0, onTime: 0, functional: 0 })).not.toHaveProperty("fulfilment");
  });
  it("is separate from the simulator, and warns against real data", () => {
    expect(readFileSync("components/government/PilotDataForm.tsx", "utf8")).not.toMatch(/useJourney|lib\/whatif|setValue\(/);
    expect(WORKSPACE_TEXT.en.data.privacy).toMatch(/Do not enter real data.*Nothing is saved or sent/);
  });
});

describe("What-if", () => {
  it("growth: six schools held still match the simulator, and the path starts with the pilot", () => {
    const still = growthPath(6).at(-1)!;
    const six = { ...BASELINE, schools: 6 };
    expect([still.totalOwn, still.totalShared]).toEqual([costOf("own", six, 5).total, costOf("pool", six, 5).total]);
    const p = growthPath(1500);
    expect(p.map((y) => [y.schools, y.hubs, y.kits])).toEqual([[6, 1, 3], [155, 8, 24], [454, 23, 69], [902, 46, 138], [1500, 75, 225]]);
    // By hand: 1,500 schools x RM5,500 to equip, plus RM700 for each of 3,017 school-years.
    expect(p[4]!.totalOwn).toBe(1500 * 5500 + 3017 * 700);
    expect(p[4]!.totalShared).toBe(1500 * 500 + 3017 * 200 + 225 * 5000 + 153 * (3 * 500 + 18000));
    for (const l of LANGS) expect(GROWTH_TEXT[l].label).toMatch(/Bukan sasaran|Not an approved target/);
  });
  it("pilot: two kits reach six schools in twelve weeks, and a breakdown longer than three weeks costs a school its turn", () => {
    expect([PILOT.schools, PILOT.pupils, PILOT.months, PILOT.weeks, PILOT.loanWeeks]).toEqual([6, 180, 3, 12, 3]);
    expect(schedule(0)).toMatchObject({ served: 6, lastWeek: 9, spare: 3 });
    expect([0, 3, 4, 6, 7, 9].map((d) => schedule(d).served)).toEqual([6, 6, 5, 5, 4, 4]);
    expect(LONGEST).toBe(3);
    // Remote schools come first, so no delay in this range reaches them.
    for (let d = 0; d <= DELAY.max; d++) expect(schedule(d).loans.filter((l) => l.area === "remote").every((l) => l.served)).toBe(true);
    // One kit is never in two schools at once.
    for (let d = 0; d <= DELAY.max; d++) for (const k of [1, 2]) schedule(d).loans.filter((l) => l.kit === k).reduce((end, l) => (expect(l.from).toBeGreaterThan(end), l.to), 0);
    expect(PILOT_TEXT.en.cannotItems.join(" ")).toMatch(/no comparison group.*lifecycle cost.*Savings.*national rollout/);
  });
  it("the twelve-school comparison is kept only as a supporting report, with its figures unchanged", () => {
    expect(readFileSync("components/government/WhatIf.tsx", "utf8")).not.toMatch(/<Simulator/);
    expect(readFileSync("components/government/Governance.tsx", "utf8")).toMatch(/name="legacy"[\s\S]*<Simulator/);
    expect([costOf("own", BASELINE, 5).total, costOf("pool", BASELINE, 5).total, breakEven("pool", BASELINE, 5)]).toEqual([108000, 130500, 13500]);
    expect(PILOT_TEXT.en.legacyNote).toMatch(/not the pilot, and not a five-year target/);
  });
  it("1,500 schools: six questions, all from the unchanged cost model, with hand-worked meeting points", () => {
    expect(SCALE_QUESTIONS).toHaveLength(6);
    expect(SETUPS.schools.at(1500)).toEqual({ x: 1500, a: 13500000, b: 10687500 });
    expect(SETUPS.perHub.threshold).toBeCloseTo(15, 9);
    expect(SETUPS.perHub.at(20)).toEqual({ x: 20, a: 9000, b: 7125 });
    expect(SETUPS.hubService.threshold).toBeCloseTo(25500, 6);
    expect(sideOf("hubService", 25500)).toBe("equal");
    expect([1, 2, 3].map((k) => SETUPS.kits.at(k).b)).toEqual([675, 1350, 2025]);
    expect(SETUPS.hubUses.threshold!.toFixed(1)).toBe("15.8");
    expect(SETUPS.students.at(45000).b.toFixed(2)).toBe("80.83");
    expect(["aLower", "equal", "bLower"]).toEqual([30000, 45000, 54000].map((x) => sideOf("students", x)));
    for (const q of SCALE_QUESTIONS) for (const x of [SETUPS[q].min, SETUPS[q].max]) for (const v of [SETUPS[q].at(x).a ?? 0, SETUPS[q].at(x).b]) expect(v, q).toBeLessThanOrEqual(SETUPS[q].top);
  });
  it("says that an asset audit is needed and projects no saving", () => {
    expect(WORKSPACE_TEXT.en.whatif.audit).toMatch(/asset audit is needed.*no savings projection/);
    for (const l of LANGS) expect(WORKSPACE_TEXT[l].whatif.differItems).toHaveLength(5);
  });
});

describe("governance", () => {
  it("eight gates, none confirmed; five roles, nobody appointed", () => {
    expect([GATES.length, CONFIRMED.length, ROLES.length]).toEqual([8, 0, 5]);
    const g = WORKSPACE_TEXT.en.gov;
    expect(g.principle).toBe("Government specifies the outcomes. The operator delivers the service. Teachers focus on teaching.");
    expect(g.rule).toBe("No asset without an operating model. No investment without lifecycle accountability.");
    expect(g.roleNote).toMatch(/No organisation has been appointed.*does not pass to PKG officers or teachers/);
    expect(g.fund).toMatch(/RM9,000.*market validation.*cannot fund a full-time operator/);
    expect(PILOT.budget.operator).toBe(9000);
    expect(g.modelNote).toMatch(/No model is automatically better.*not a reason to choose school ownership/);
  });
  it("nine checks before a pilot, four before any later decision, all in both languages", () => {
    expect(RISKS.filter((r) => beforeOf(r) === "pilot")).toHaveLength(9);
    expect(RISKS.filter((r) => beforeOf(r) === "scale")).toEqual(["validation", "cost", "effect", "scalability"]);
    for (const l of LANGS) for (const r of RISKS) expect(VALUE_TEXT[l].risks[r]).toBeTruthy();
  });
});
