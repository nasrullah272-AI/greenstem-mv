/**
 * Proposed decision rules for the pilot (SPEC 18.29), for discussion and not official policy. They suggest; an accountable
 * person decides. A serious safety concern outweighs any good result. A gap in the evidence is reported as a gap, never
 * as poor performance.
 */
import { HEADLINES, reached, resultsOf, type HeadlineId, type PilotData } from "./performance";
import { PILOT, PLANNED_SERVICE } from "./value";

export type Status = "met" | "notYet" | "unknown";
/** Whether each headline condition is met. Learning counts only when every school has enough matched evidence. */
export function statusOf(d: PilotData): Record<HeadlineId, Status> {
  const r = resultsOf(d);
  const enough = d.adequate !== undefined && d.adequate >= PILOT.schools;
  return Object.fromEntries(HEADLINES.map((id) => {
    const v = r[id];
    if (v === undefined || (id === "competency" && !enough)) return [id, "unknown"];
    return [id, reached(id, v) ? "met" : "notYet"];
  })) as Record<HeadlineId, Status>;
}

export const OUTCOMES = ["continue", "adapt", "pause", "insufficient"] as const;
export type Outcome = (typeof OUTCOMES)[number];
export const REASONS = {
  pause: ["fewSchools", "noOperator", "safety", "overspent"],
  adapt: ["fiveSchools", "workload", "thinEvidence", "learning", "voice", "serviceCost", "overCeiling", "reserve"],
  missing: ["completed", "prepCut", "learning", "adequate", "spend", "responses", "concerns", "operator"],
} as const;
export type PauseReason = (typeof REASONS.pause)[number];
export type AdaptReason = (typeof REASONS.adapt)[number];
export type Missing = (typeof REASONS.missing)[number];
export type Verdict = { outcome: Outcome; pause: PauseReason[]; adapt: AdaptReason[]; missing: Missing[] };

export function decide(d: PilotData): Verdict {
  const r = resultsOf(d);
  const over = d.spend !== undefined && d.spend > PILOT.ceiling;
  const when = <T,>(rows: readonly (readonly [T, boolean])[]) => rows.filter(([, on]) => on).map(([id]) => id);
  const pause = when<PauseReason>([
    ["fewSchools", d.completed !== undefined && d.completed <= 4],
    ["noOperator", d.operator === 0],
    ["safety", (d.concerns ?? 0) > 0],
    ["overspent", over && d.authorised !== 1],
  ]);
  const adapt = when<AdaptReason>([
    ["fiveSchools", d.completed === 5],
    ["workload", r.prepTime !== undefined && !reached("prepTime", r.prepTime)],
    ["thinEvidence", d.adequate !== undefined && d.adequate < PILOT.schools],
    ["learning", r.competency !== undefined && !reached("competency", r.competency)],
    ["voice", d.responses !== undefined && d.responses < PILOT.schools],
    ["serviceCost", d.service !== undefined && d.service > PLANNED_SERVICE],
    ["overCeiling", over && d.authorised === 1],
    ["reserve", !over && d.spend !== undefined && d.spend > PILOT.planned && d.authorised !== 1],
  ]);
  const missing = when<Missing>([
    ["completed", d.completed === undefined],
    ["prepCut", d.prepCut === undefined],
    ["learning", r.competency === undefined],
    ["adequate", d.adequate === undefined],
    ["spend", d.spend === undefined],
    ["responses", d.responses === undefined],
    ["concerns", d.concerns === undefined],
    ["operator", d.operator === undefined],
  ]);
  return { outcome: pause.length ? "pause" : missing.length ? "insufficient" : adapt.length ? "adapt" : "continue", pause, adapt, missing };
}
