/**
 * Strategic Command Centre (T16, SPEC 18.17): what a decision-maker can and cannot know today, in
 * five public value dimensions. It reads the journey's one hand-over record. There is no overall
 * score, and an indicator that nobody has measured has no value, never a zero.
 */
import type { Journey } from "./journey";
import { impactInputs } from "./measures";
import { costPerPupil, costPerUse, invalidFields, PILOT, PILOT_BASE, TARGETS, type Kind } from "./value";

export const DIMENSIONS = ["policy", "economic", "environment", "equity", "institution"] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export const INDICATORS = [
  "gscaChange", "criterion", "completeness", "activities",
  "pilotCost", "costPerPupil", "costPerAccess", "teacherTime",
  "setsNeeded", "energy", "reuse", "travel",
  "schoolsReached", "specialistAccess", "location", "support",
  "utilisation", "onTime", "functional", "partner", "roles",
] as const;
export type IndicatorId = (typeof INDICATORS)[number];
export type Indicator = {
  id: IndicatorId;
  dimension: Dimension;
  kind: Exclude<Kind, "target">;
  /** Numbers for the wording file, or null when there is nothing to show. */
  value: Record<string, number | string> | null;
  /** A provisional pilot target, shown apart from the value. */
  target: number | null;
  /** True when a simulator assumption is blank or out of range: nothing is shown, and nothing else is used in its place. */
  invalid?: true;
};

export function indicators(j: Journey): Indicator[] {
  const x = impactInputs(j);
  const g = x.gsca;
  const s = g?.summary;
  const synthetic = (value: Indicator["value"]) => ({ kind: value ? ("synthetic" as const) : ("notMeasured" as const), value });
  const assumed = (value: Indicator["value"]) => ({ kind: value ? ("assumption" as const) : ("notMeasured" as const), value });
  const open = { kind: "notMeasured" as const, value: null };
  const a = j.value;
  const broken = invalidFields(a).length > 0;
  const own = broken ? null : costPerUse("own", a, 5);
  const pool = broken ? null : costPerUse("pool", a, 5);
  const modelled = (value: Indicator["value"]): Pick<Indicator, "kind" | "value" | "invalid"> => (broken ? { kind: "assumption", value: null, invalid: true } : assumed(value));
  const row = (id: IndicatorId, dimension: Dimension, rest: Pick<Indicator, "kind" | "value" | "invalid">, target: number | null = null): Indicator => ({ id, dimension, ...rest, target });
  return [
    row("gscaChange", "policy", synthetic(s && s.change !== null ? { change: s.change, matched: s.matched, records: s.students } : null), TARGETS.gsca),
    row("criterion", "policy", synthetic(g && g.criterion.assessed > 0 ? { reached: g.criterion.reached, assessed: g.criterion.assessed } : null)),
    row("completeness", "policy", synthetic(s ? { done: s.assessed, all: s.planned } : null), TARGETS.completeness),
    row("activities", "policy", open),
    row("pilotCost", "economic", assumed({ total: PILOT.ceiling })),
    // The planned scenario, not the "what if" figures a visitor may have typed.
    row("costPerPupil", "economic", assumed({ cost: costPerPupil(PILOT_BASE)!, pupils: PILOT.pupils })),
    row("costPerAccess", "economic", modelled(own !== null && pool !== null && own > 0 ? { own, pool, percent: ((pool - own) / own) * 100 } : null), TARGETS.costPerAccess),
    row("teacherTime", "economic", open, TARGETS.teacherTime),
    row("setsNeeded", "environment", modelled({ own: a.schools, pool: a.sharedSets })),
    row("energy", "environment", open),
    row("reuse", "environment", open),
    row("travel", "environment", open),
    row("schoolsReached", "equity", open, TARGETS.access),
    row("specialistAccess", "equity", synthetic(x.specialistWanted.length ? { wanted: x.specialistWanted.length, requested: x.specialistRequested.length } : null)),
    row("location", "equity", open),
    row("support", "equity", open),
    row("utilisation", "institution", open, TARGETS.utilisation),
    row("onTime", "institution", open, TARGETS.onTime),
    row("functional", "institution", open, TARGETS.functional),
    row("partner", "institution", synthetic(x.partnerId ? { partner: x.partnerId } : null)),
    row("roles", "institution", open),
  ];
}

/** What still has to be shown, and before which decision. Kept here so that no screen can quietly drop one. */
export const RISKS = ["curriculum", "teacher", "science", "trial", "rubric", "workload", "coordinator", "funding", "schedule", "validation", "cost", "effect", "scalability"] as const;
export type Risk = (typeof RISKS)[number];
/** The owner's gates of 27 December 2026: preliminary checks before a pilot, fuller evidence before any later decision. */
const LATER: readonly Risk[] = ["validation", "cost", "effect", "scalability"];
export const beforeOf = (r: Risk): "pilot" | "scale" => (LATER.includes(r) ? "scale" : "pilot");
