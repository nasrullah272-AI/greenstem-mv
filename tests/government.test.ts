import { readdirSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Dashboard from "../components/government/Dashboard";
import { beforeOf, CONFIRMED, GATES, READINESS, RISKS, ROLES } from "../lib/governance";
import { decide, statusOf } from "../lib/decision";
import { AUDIT, expansion, STAGES, sumOf } from "../lib/growth";
import type { Lang } from "../lib/i18n";
import { PILOT_TEXT } from "../lib/i18n/pilot";
import { STRATEGY_TEXT } from "../lib/i18n/strategy";
import { SCALE_TEXT } from "../lib/i18n/scale";
import { VALUE_TEXT } from "../lib/i18n/value";
import { VIEWS, WORKSPACE_TEXT } from "../lib/i18n/workspace";
import { DIMENSIONS, HEADLINES, INDICATOR_IDS, INDICATORS, learningOf, MAIN, PILOT_CAPACITY, PILOT_GROUPS, pilotSchema, problemsIn, reached, resultsOf, TRIAL } from "../lib/performance";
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
      expect(f.slice(0, 3)).toEqual([String(PILOT.schools), `±${PILOT.pupils}`, String(PILOT.kits)]);
    }
    expect(WORKSPACE_TEXT.en.real.title).toBe("Pilot not commenced");
  });
  it("five headline indicators, with the owner's conditions, and more detail behind them", () => {
    expect([...MAIN].sort()).toEqual([...HEADLINES].sort());
    expect(HEADLINES.map((i) => INDICATORS[i].target)).toEqual([6, 20, 2, 50000, 6]);
    for (const d of DIMENSIONS) expect(INDICATOR_IDS.some((i) => INDICATORS[i].dimension === d), d).toBe(true);
    // Kit use is reported but has no target, so nobody is pushed to fill spare slots.
    expect(INDICATORS.utilisation.target).toBeNull();
    for (const l of LANGS) for (const i of INDICATOR_IDS) expect(WORKSPACE_TEXT[l].indicators[i].source).toBeTruthy();
    expect(STRATEGY_TEXT.en.headlines.proposed).toMatch(/not official standards/);
  });
  it("learning starts unmeasured, and its condition waits for validated instruments", () => {
    const t = WORKSPACE_TEXT.en;
    expect([t.perf.baselineNone, t.perf.actualNone]).toEqual(["Not yet established", "Not yet measured"]);
    expect(t.indicators.competency.target).toMatch(/once the instruments are validated/);
    expect([reached("competency", 1), reached("competency", 2), reached("utilisation", 10)]).toEqual([false, true, null]);
  });
  it("the dashboard shows planned figures as planned: five budget parts add to RM45,000, and unmeasured gauges are empty", () => {
    const b = PILOT.budget;
    expect(b.kitShare + b.kitDirect + (b.operator + b.maintenance) + (b.training + b.platform) + b.evaluation + (b.consumables + b.contingency)).toBe(PILOT.planned);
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
    expect([sim.SCHOOLS, sim.HUBS, sim.KITS, sim.SLOTS, sim.MET, sim.STUDENTS]).toEqual([1500, 75, 225, 2250, 1440, 45000]);
    expect(sim.YEAR_ONE).toBe(3637500);
    expect(sim.COSTS[1]!.totals).toEqual([13500000, 10687500, 17250000]);
    expect(sim.AREAS.map((a) => sim.areaShare(a).toFixed(1))).toEqual(["98.0", "97.0", "87.1"]);
    expect([sim.RESULTS.fulfilment, sim.RESULTS.utilisation!.toFixed(1)]).toEqual([96, "64.0"]);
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
  it("the invented example is valid, misses two conditions, and the rules say adapt", () => {
    expect(problemsIn(TRIAL)).toEqual({});
    const r = resultsOf(TRIAL);
    expect([r.completion, r.prepTime, r.competency, r.spend, r.voice, r.onTime!.toFixed(1), r.evidence!.toFixed(1), Math.round(r.costPerUse!)]).toEqual([6, 17, 3, 43900, 6, "83.3", "88.3", 1933]);
    expect(statusOf(TRIAL)).toEqual({ completion: "met", prepTime: "notYet", competency: "unknown", spend: "met", voice: "met" });
    expect(decide(TRIAL)).toEqual({ outcome: "adapt", pause: [], adapt: ["workload", "thinEvidence"], missing: [] });
  });
  it("refuses impossible counts and has no place for a name", () => {
    expect(problemsIn({ ...TRIAL, matched: 61 }).matched).toBe("sampled");
    expect(problemsIn({ ...TRIAL, fulfilled: 7 }).fulfilled).toBe("requests");
    expect(problemsIn({ ...TRIAL, spend: NaN }).spend).toBe("number");
    expect(pilotSchema.safeParse({ ...TRIAL, school: "x" }).success).toBe(false);
    expect(PILOT_GROUPS.flatMap((g) => [...g.fields]).sort()).toEqual(Object.keys(TRIAL).sort());
  });
  it("hides a very small group, and gives no figure where nothing was counted", () => {
    const small = { ...TRIAL, matched: 4, systemsBefore: 1, systemsAfter: 2, criticalBefore: 1, criticalAfter: 2, integratedBefore: 1, integratedAfter: 2 };
    expect(learningOf(small)!).toMatchObject({ hidden: true, rows: [] });
    expect(resultsOf({ ...TRIAL, requests: 0, fulfilled: 0, onTime: 0, functional: 0 })).not.toHaveProperty("fulfilment");
  });
  it("is separate from the simulator, and warns against real data", () => {
    expect(readFileSync("components/government/PilotDataForm.tsx", "utf8")).not.toMatch(/useJourney|lib\/whatif|setValue\(/);
    expect(WORKSPACE_TEXT.en.data.privacy).toMatch(/Do not enter real data.*Nothing is saved or sent/);
  });
});

describe("the proposed decision rules", () => {
  const good = { ...TRIAL, adequate: 6, prepCut: 22 };
  it("continue only when every condition holds", () => expect(decide(good)).toEqual({ outcome: "continue", pause: [], adapt: [], missing: [] }));
  it.each([
    ["five schools", { completed: 5 }, "adapt"],
    ["four schools", { completed: 4 }, "pause"],
    ["19% less time", { prepCut: 19 }, "adapt"],
    ["more time, not less", { prepCut: -10 }, "adapt"],
    ["one school does not answer", { responses: 5 }, "adapt"],
    ["thin evidence in one school", { adequate: 5 }, "adapt"],
    ["one competency grows", { systemsAfter: 17, criticalAfter: 20 }, "adapt"],
    ["no operating arrangement", { operator: 0 }, "pause"],
    ["over the ceiling, not authorised", { spend: 50001 }, "pause"],
    ["over the ceiling, authorised", { spend: 50001, authorised: 1 }, "adapt"],
    ["reserve used without approval", { spend: 47000 }, "adapt"],
    ["reserve used with approval", { spend: 47000, authorised: 1 }, "continue"],
    ["dear service", { service: 12001 }, "adapt"],
  ] as const)("%s: %s", (_, change, outcome) => expect(decide({ ...good, ...change }).outcome).toBe(outcome));
  it("a serious concern outweighs good results", () => expect(decide({ ...good, concerns: 1 })).toMatchObject({ outcome: "pause", pause: ["safety"] }));
  it("a gap is a gap, not a failure", () => {
    const v = decide({ ...good, spend: undefined, service: undefined, prepCut: undefined });
    expect(v).toEqual({ outcome: "insufficient", pause: [], adapt: [], missing: ["prepCut", "spend"] });
    expect(statusOf({})).toEqual({ completion: "unknown", prepTime: "unknown", competency: "unknown", spend: "unknown", voice: "unknown" });
    // A known safety concern still pauses, whatever else is missing.
    expect(decide({ concerns: 2 }).outcome).toBe("pause");
  });
  it("is labelled as a proposal and never as national approval", () => {
    expect(STRATEGY_TEXT.en.rules.note).toMatch(/Not official policy/);
    expect(STRATEGY_TEXT.en.rules.columns.continue.text).toMatch(/not national approval/);
  });
  it("readiness: thirteen items, and the nine without a funding source are said to have none", () => {
    expect([READINESS.length, READINESS.filter((r) => r.line === null).length]).toEqual([13, 9]);
    expect(STRATEGY_TEXT.en.priority.why).toMatch(/0 of 13.*Nine/);
    expect(STRATEGY_TEXT.ms.priority.why).toMatch(/0 daripada 13.*Sembilan/);
  });
});

describe("What-if", () => {
  it("the earlier five-year path is reproduced to the ringgit, and only new kits are bought", () => {
    expect(AUDIT.map((y) => [y.schools, y.hubs, y.kits])).toEqual([[6, 1, 3], [155, 8, 24], [454, 23, 69], [902, 46, 138], [1500, 75, 225]]);
    expect([sumOf("equipment"), sumOf("service"), sumOf("maintenance"), sumOf("basic"), sumOf("consumables"), sumOf("replacement")]).toEqual([1125000, 2754000, 229500, 750000, 603400, 0]);
    expect(sumOf("equipment") + sumOf("service")).toBe(3879000);
    expect([sumOf("total"), AUDIT[4]!.running, sumOf("own")]).toEqual([5461900, 5461900, 10361900]);
    expect(AUDIT.reduce((n, y) => n + y.kitsAdded, 0)).toBe(225);
    for (const l of LANGS) expect(STRATEGY_TEXT[l].five.label).toMatch(/Bukan jadual yang disyorkan|Not a recommended schedule/);
  });
  it("capacity at 1,500 schools gives the owner's figures, with downtime not taken off twice", () => {
    expect(expansion(1500)).toMatchObject({ hubs: 75, kits: 225, slots: 2250, kitCost: 1125000, serviceCost: 1350000 });
    expect(expansion(1500).use.toFixed(1)).toBe("66.7");
    expect(expansion(21).hubs).toBe(2);
  });
  it("stages are ranges behind gates, with no dates", () => {
    expect(STAGES.map((s) => [s.from, s.to])).toEqual([[6, 6], [18, 24], [48, 60], [150, 155], [null, 1500]]);
    expect(STRATEGY_TEXT.en.stages.text).toMatch(/evidence and approval, not on a date/);
    expect(JSON.stringify(STRATEGY_TEXT.en.stages)).not.toMatch(/[Yy]ear \d|20[2-9]\d/);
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
    expect(PILOT_TEXT.en.legacyNote).toMatch(/not the pilot, and not a current decision figure/);
  });
  it("1,500 schools: six questions, all from the unchanged cost model, with hand-worked meeting points", () => {
    expect(SCALE_QUESTIONS).toHaveLength(6);
    expect(SETUPS.schools.at(1500)).toEqual({ x: 1500, a: 13500000, b: 10687500 });
    expect(SETUPS.perHub.threshold).toBeCloseTo(15, 9);
    expect(SETUPS.perHub.at(20)).toEqual({ x: 20, a: 9000, b: 7125 });
    expect(SETUPS.hubService.threshold).toBeCloseTo(25500, 6);
    expect(sideOf("hubService", 25500)).toBe("equal");
    expect([1, 2, 3].map((k) => SETUPS.kits.at(k).b)).toEqual([750, 1500, 2250]);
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
    expect(g.fund).toMatch(/RM10,000.*market validation.*cannot fund a full-time team/);
    expect(PILOT.budget.operator).toBe(PILOT.operatorParts.coordination + PILOT.operatorParts.transport);
    expect(g.modelNote).toMatch(/No model is automatically better.*not a reason to choose school ownership/);
  });
  it("nine checks before a pilot, four before any later decision, all in both languages", () => {
    expect(RISKS.filter((r) => beforeOf(r) === "pilot")).toHaveLength(9);
    expect(RISKS.filter((r) => beforeOf(r) === "scale")).toEqual(["validation", "cost", "effect", "scalability"]);
    for (const l of LANGS) for (const r of RISKS) expect(VALUE_TEXT[l].risks[r]).toBeTruthy();
  });
});
