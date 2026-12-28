/**
 * Sustainability performance (SPEC 18.27): nine indicators the owner put first, five more for equipment, each with a
 * dimension, a proposed target, a source, someone who reports it and a horizon. There is no overall score, no red or
 * amber limit, and what nobody has measured stays empty. No request, no storage.
 */
import { z } from "zod";
import { changeOf, SELECTED, SMALLEST_GROUP } from "./pbd";
import { capacityOf, PILOT } from "./value";

export const DIMENSIONS = ["effectiveness", "economic", "environment", "equity", "institution"] as const;
export type Dimension = (typeof DIMENSIONS)[number];
export const REPORTERS = ["evaluator", "schools", "partner", "owner"] as const;
export type Reporter = (typeof REPORTERS)[number];
export const HORIZON_IDS = ["short", "medium", "long", "strategic"] as const;
export type HorizonId = (typeof HORIZON_IDS)[number];

type Rule = { dimension: Dimension; target: number | null; sense: "atLeast" | "atMost"; reporter: Reporter; horizon: HorizonId; detail?: true };
/** Proposed planning targets, not KPM standards. Null: no target yet, or none intended. */
export const INDICATORS = {
  competency: { dimension: "effectiveness", target: null, sense: "atLeast", reporter: "evaluator", horizon: "medium" },
  prepTime: { dimension: "institution", target: 30, sense: "atLeast", reporter: "evaluator", horizon: "medium" },
  utilisation: { dimension: "environment", target: 70, sense: "atLeast", reporter: "partner", horizon: "medium" },
  fulfilment: { dimension: "equity", target: 95, sense: "atLeast", reporter: "partner", horizon: "medium" },
  access: { dimension: "equity", target: 100, sense: "atLeast", reporter: "schools", horizon: "medium" },
  onTime: { dimension: "institution", target: 95, sense: "atLeast", reporter: "partner", horizon: "medium" },
  functional: { dimension: "environment", target: 98, sense: "atLeast", reporter: "partner", horizon: "medium" },
  inventory: { dimension: "institution", target: 99, sense: "atLeast", reporter: "partner", horizon: "medium" },
  spend: { dimension: "economic", target: PILOT.ceiling, sense: "atMost", reporter: "owner", horizon: "medium" },
  idle: { dimension: "environment", target: null, sense: "atMost", reporter: "partner", horizon: "long", detail: true },
  serviceable: { dimension: "environment", target: null, sense: "atLeast", reporter: "partner", horizon: "long", detail: true },
  schoolsPerKit: { dimension: "equity", target: null, sense: "atLeast", reporter: "partner", horizon: "long", detail: true },
  maintenance: { dimension: "economic", target: null, sense: "atMost", reporter: "partner", horizon: "long", detail: true },
  costPerUse: { dimension: "economic", target: null, sense: "atMost", reporter: "owner", horizon: "long", detail: true },
} as const satisfies Record<string, Rule>;
export type IndicatorId = keyof typeof INDICATORS;
export const INDICATOR_IDS = Object.keys(INDICATORS) as IndicatorId[];
export const MAIN = INDICATOR_IDS.filter((id) => !(INDICATORS[id] as Rule).detail);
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

const count = z.number().int().min(0).max(1_000_000);
/** Aggregates only. There is no field for a school's name, a teacher or a student, and unknown fields are refused. */
export const pilotSchema = z
  .strictObject({
    schools: count, supported: count, students: count, activities: count,
    sampled: count, matched: count,
    systemsBefore: count, systemsAfter: count, criticalBefore: count, criticalAfter: count, integratedBefore: count, integratedAfter: count,
    prepBefore: count, prepAfter: count,
    slots: count, requests: count, fulfilled: count, onTime: count, functional: count,
    listed: count, found: count, spend: count,
  })
  .superRefine((d, c) => {
    const most = (a: keyof typeof d, b: keyof typeof d) => {
      if (d[a] > d[b]) c.addIssue({ code: "custom", path: [a], message: b });
    };
    most("supported", "schools"); most("sampled", "students"); most("matched", "sampled");
    for (const k of ["systemsBefore", "systemsAfter", "criticalBefore", "criticalAfter", "integratedBefore", "integratedAfter"] as const) most(k, "matched");
    most("fulfilled", "requests"); most("fulfilled", "slots"); most("onTime", "fulfilled"); most("functional", "fulfilled"); most("found", "listed");
  });
export type PilotData = z.infer<typeof pilotSchema>;
export type PilotField = keyof PilotData;
/** The groups on screen, with who would report them. */
export const PILOT_GROUPS = [
  { id: "reach", reporter: "schools", fields: ["schools", "supported", "students", "activities"] },
  { id: "learning", reporter: "evaluator", fields: ["sampled", "matched", "systemsBefore", "systemsAfter", "criticalBefore", "criticalAfter", "integratedBefore", "integratedAfter"] },
  { id: "workload", reporter: "evaluator", fields: ["prepBefore", "prepAfter"] },
  { id: "service", reporter: "partner", fields: ["slots", "requests", "fulfilled", "onTime", "functional", "listed", "found"] },
  { id: "money", reporter: "owner", fields: ["spend"] },
] as const satisfies readonly { id: string; reporter: Reporter; fields: readonly PilotField[] }[];
export type PilotGroup = (typeof PILOT_GROUPS)[number]["id"];

/** Invented figures for trying the workflow. Slots follow the pilot's own capacity rule. */
export const TRIAL: PilotData = {
  schools: 6, supported: 6, students: 176, activities: 6,
  sampled: 90, matched: 84,
  systemsBefore: 26, systemsAfter: 55, criticalBefore: 32, criticalAfter: 53, integratedBefore: 22, integratedAfter: 45,
  prepBefore: 120, prepAfter: 90,
  slots: PILOT_CAPACITY.slots, requests: 6, fulfilled: 6, onTime: 5, functional: 6,
  listed: 80, found: 79, spend: 47200,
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
const share = (a: number, b: number): number | undefined => (b > 0 ? (a / b) * 100 : undefined);
/** Matched evidence for each competency. A very small group is hidden: a provisional safeguard, not a guarantee of privacy. */
export function learningOf(d: PilotData): Learning {
  const hidden = d.matched < SMALLEST_GROUP;
  const pairs = [[d.systemsBefore, d.systemsAfter], [d.criticalBefore, d.criticalAfter], [d.integratedBefore, d.integratedAfter]] as const;
  return {
    matched: d.matched,
    complete: share(d.matched, d.sampled) ?? null,
    hidden,
    rows: hidden ? [] : SELECTED.map((competency, i) => ({ competency, ...changeOf({ matched: d.matched, before: pairs[i]![0], after: pairs[i]![1] })! })),
  };
}
/** The indicators that these counts can answer. A question nobody can answer from them gets no value. */
export function resultsOf(d: PilotData): Results {
  const r: Record<string, number | undefined> = {
    prepTime: d.prepBefore > 0 ? ((d.prepBefore - d.prepAfter) / d.prepBefore) * 100 : undefined,
    utilisation: share(d.fulfilled, d.slots),
    fulfilment: share(d.fulfilled, d.requests),
    access: share(d.supported, d.schools),
    onTime: share(d.onTime, d.fulfilled),
    functional: share(d.functional, d.fulfilled),
    inventory: share(d.found, d.listed),
    spend: d.spend,
  };
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined)) as Results;
}
