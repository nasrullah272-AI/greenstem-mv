/**
 * Sustainability performance (SPEC 18.29): five headline indicators for the pilot, and more detail behind them. Each has
 * a dimension, a source and someone who reports it. The conditions are proposed for discussion. There is no overall
 * score, and what nobody has measured stays empty. No request, no storage.
 */
import { z } from "zod";
import { changeOf, SELECTED, SMALLEST_GROUP } from "./pbd";
import { capacityOf, PILOT } from "./value";

export const DIMENSIONS = ["effectiveness", "economic", "environment", "equity", "institution"] as const;
export type Dimension = (typeof DIMENSIONS)[number];
export const REPORTERS = ["evaluator", "schools", "partner", "owner"] as const;
export type Reporter = (typeof REPORTERS)[number];
export const HORIZON_IDS = ["ready", "pilot", "decide", "medium", "five"] as const;
export type HorizonId = (typeof HORIZON_IDS)[number];

type Rule = { dimension: Dimension; target: number | null; sense: "atLeast" | "atMost"; reporter: Reporter; horizon: HorizonId; detail?: true };
/** Proposed pilot conditions, not KPM standards. Null: no target, on purpose. Kit use has none, because spare capacity protects a service. */
export const INDICATORS = {
  completion: { dimension: "institution", target: PILOT.schools, sense: "atLeast", reporter: "schools", horizon: "pilot" },
  prepTime: { dimension: "institution", target: 20, sense: "atLeast", reporter: "evaluator", horizon: "pilot" },
  competency: { dimension: "effectiveness", target: 2, sense: "atLeast", reporter: "evaluator", horizon: "pilot" },
  spend: { dimension: "economic", target: PILOT.ceiling, sense: "atMost", reporter: "owner", horizon: "pilot" },
  voice: { dimension: "equity", target: PILOT.schools, sense: "atLeast", reporter: "schools", horizon: "pilot" },
  evidence: { dimension: "effectiveness", target: PILOT.matchedShare, sense: "atLeast", reporter: "evaluator", horizon: "pilot", detail: true },
  fulfilment: { dimension: "equity", target: 95, sense: "atLeast", reporter: "partner", horizon: "pilot", detail: true },
  utilisation: { dimension: "environment", target: null, sense: "atLeast", reporter: "partner", horizon: "pilot", detail: true },
  access: { dimension: "equity", target: 100, sense: "atLeast", reporter: "schools", horizon: "pilot", detail: true },
  onTime: { dimension: "institution", target: 95, sense: "atLeast", reporter: "partner", horizon: "pilot", detail: true },
  functional: { dimension: "environment", target: 98, sense: "atLeast", reporter: "partner", horizon: "pilot", detail: true },
  inventory: { dimension: "institution", target: 99, sense: "atLeast", reporter: "partner", horizon: "pilot", detail: true },
  costPerUse: { dimension: "economic", target: null, sense: "atMost", reporter: "owner", horizon: "pilot", detail: true },
  idle: { dimension: "environment", target: null, sense: "atMost", reporter: "partner", horizon: "medium", detail: true },
  serviceable: { dimension: "environment", target: null, sense: "atLeast", reporter: "partner", horizon: "medium", detail: true },
  schoolsPerKit: { dimension: "equity", target: null, sense: "atLeast", reporter: "partner", horizon: "medium", detail: true },
  maintenance: { dimension: "economic", target: null, sense: "atMost", reporter: "partner", horizon: "medium", detail: true },
} as const satisfies Record<string, Rule>;
export type IndicatorId = keyof typeof INDICATORS;
export const INDICATOR_IDS = Object.keys(INDICATORS) as IndicatorId[];
export const MAIN = INDICATOR_IDS.filter((id) => !(INDICATORS[id] as Rule).detail);
export const HEADLINES = ["completion", "prepTime", "competency", "spend", "voice"] as const;
export type HeadlineId = (typeof HEADLINES)[number];
export const DETAIL = INDICATOR_IDS.filter((id) => (INDICATORS[id] as Rule).detail);

/** A value to show. Text such as "33.3% to 80%" is made in the wording file, never here. */
export type Results = Partial<Record<IndicatorId, number>>;
/** Said only as "at the proposed target" or "not yet there". A real decision needs a person to read the reasons. */
export function reached(id: IndicatorId, value: number): boolean | null {
  const { target, sense } = INDICATORS[id] as Rule;
  return target === null ? null : sense === "atLeast" ? value >= target : value <= target;
}

/** Two kits, six schools, twelve weeks: exactly enough, with no spare loan. */
export const PILOT_CAPACITY = capacityOf(PILOT.kits, PILOT.schools, { weeks: PILOT.weeks, cycle: PILOT.loanWeeks, downtime: PILOT.downtime });

// --- "Update Pilot Data": whole-programme counts, tried out with invented figures ----------------

const count = z.number().int().min(0).max(1_000_000).optional();
const flag = z.number().int().min(0).max(1).optional();
/**
 * Aggregates only. There is no field for a school's name, a teacher or a student, and unknown fields are refused. Any
 * field may be left out: that means "not reported", which is never the same as poor performance.
 */
export const pilotSchema = z
  .strictObject({
    schools: count, supported: count, students: count, completed: count, responses: count,
    sampled: count, matched: count, adequate: count,
    systemsBefore: count, systemsAfter: count, criticalBefore: count, criticalAfter: count, integratedBefore: count, integratedAfter: count,
    prepBefore: count, prepAfter: count, prepCut: z.number().int().min(-1000).max(100).optional(), training: count,
    slots: count, requests: count, fulfilled: count, onTime: count, functional: count, listed: count, found: count,
    spend: count, service: count,
    concerns: count, operator: flag, authorised: flag,
  })
  .superRefine((d, c) => {
    const most = (a: keyof typeof d, b: keyof typeof d) => {
      if (d[a] !== undefined && d[b] !== undefined && d[a]! > d[b]!) c.addIssue({ code: "custom", path: [a], message: b });
    };
    for (const k of ["supported", "completed", "responses", "adequate"] as const) most(k, "schools");
    most("sampled", "students"); most("matched", "sampled");
    for (const k of ["systemsBefore", "systemsAfter", "criticalBefore", "criticalAfter", "integratedBefore", "integratedAfter"] as const) most(k, "matched");
    most("fulfilled", "requests"); most("fulfilled", "slots"); most("onTime", "fulfilled"); most("functional", "fulfilled"); most("found", "listed"); most("service", "spend");
  });
export type PilotData = z.infer<typeof pilotSchema>;
export type PilotField = keyof PilotData;
/** Answered yes or no, not with a number. */
export const FLAGS: readonly PilotField[] = ["operator", "authorised"];
/** The groups on screen, with who would report them. */
export const PILOT_GROUPS = [
  { id: "reach", reporter: "schools", fields: ["schools", "completed", "students", "responses", "supported"] },
  { id: "learning", reporter: "evaluator", fields: ["sampled", "matched", "adequate", "systemsBefore", "systemsAfter", "criticalBefore", "criticalAfter", "integratedBefore", "integratedAfter"] },
  { id: "workload", reporter: "evaluator", fields: ["prepBefore", "prepAfter", "prepCut", "training"] },
  { id: "service", reporter: "partner", fields: ["slots", "requests", "fulfilled", "onTime", "functional", "listed", "found"] },
  { id: "money", reporter: "owner", fields: ["spend", "service", "authorised"] },
  { id: "conditions", reporter: "owner", fields: ["concerns", "operator"] },
] as const satisfies readonly { id: string; reporter: Reporter; fields: readonly PilotField[] }[];
export type PilotGroup = (typeof PILOT_GROUPS)[number]["id"];

/** Invented figures for trying the workflow. Two conditions are missed on purpose, so that the example is not a success story. */
export const TRIAL: PilotData = {
  schools: 6, supported: 6, students: 176, completed: 6, responses: 6,
  sampled: 60, matched: 53, adequate: 5,
  systemsBefore: 17, systemsAfter: 34, criticalBefore: 20, criticalAfter: 33, integratedBefore: 14, integratedAfter: 28,
  prepBefore: 120, prepAfter: 100, prepCut: 17, training: 180,
  slots: PILOT_CAPACITY.slots, requests: 6, fulfilled: 6, onTime: 5, functional: 6, listed: 80, found: 79,
  spend: 43900, service: 11600, authorised: 0,
  concerns: 0, operator: 1,
};

/** First problem for each field: "number" when it is not a whole number, or the field it may not exceed. */
export function problemsIn(d: PilotData): Partial<Record<PilotField, string>> {
  const r = pilotSchema.safeParse(d);
  if (r.success) return {};
  const out: Partial<Record<PilotField, string>> = {};
  for (const i of r.error.issues) out[i.path[0] as PilotField] ??= i.code === "custom" ? i.message : "number";
  return out;
}

export type Learning = { matched: number; complete: number | null; hidden: boolean; rows: { competency: (typeof SELECTED)[number]; before: number; after: number; points: number }[] };
const share = (a?: number, b?: number): number | undefined => (a !== undefined && b !== undefined && b > 0 ? (a / b) * 100 : undefined);
/** Matched evidence for each competency. A very small group is hidden: a provisional safeguard, not a guarantee of privacy. Null when nothing was reported. */
export function learningOf(d: PilotData): Learning | null {
  const { matched } = d;
  if (matched === undefined) return null;
  const hidden = matched < SMALLEST_GROUP;
  const pairs = [[d.systemsBefore, d.systemsAfter], [d.criticalBefore, d.criticalAfter], [d.integratedBefore, d.integratedAfter]] as const;
  return {
    matched,
    complete: share(matched, d.sampled) ?? null,
    hidden,
    rows: hidden ? [] : SELECTED.flatMap((competency, i) => {
      const [before, after] = pairs[i]!;
      return before === undefined || after === undefined ? [] : [{ competency, ...changeOf({ matched, before, after })! }];
    }),
  };
}
/** The indicators that these counts can answer. A question nobody can answer from them gets no value. */
export function resultsOf(d: PilotData): Results {
  const learned = learningOf(d);
  const r: Record<string, number | undefined> = {
    completion: d.completed,
    prepTime: d.prepCut,
    // Counted only when all three competencies were reported, so that a missing one is not read as no progress.
    competency: learned && learned.rows.length === SELECTED.length ? learned.rows.filter((x) => x.points > 0).length : undefined,
    spend: d.spend,
    voice: d.responses,
    evidence: share(d.matched, d.sampled),
    utilisation: share(d.fulfilled, d.slots),
    fulfilment: share(d.fulfilled, d.requests),
    access: share(d.supported, d.schools),
    onTime: share(d.onTime, d.fulfilled),
    functional: share(d.functional, d.fulfilled),
    inventory: share(d.found, d.listed),
    costPerUse: d.service !== undefined && d.fulfilled ? d.service / d.fulfilled : undefined,
  };
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined)) as Results;
}
