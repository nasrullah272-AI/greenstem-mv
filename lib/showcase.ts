/**
 * Product Showcase (SPEC 18.19, 18.20): one teacher and one class through a proposed four-week project, in three minutes. A step says only which
 * part of the story is on screen. What appears is worked out by the same rules as the Teacher
 * Workspace, from the same synthetic class, and each step rebuilds that class, so a wrong click
 * never spoils the next one. No management view appears here.
 */
import { SYNTHETIC_RECORDS, withMark, type StudentRecord } from "./gsca";
import { COOL_SCHOOL_JOURNEY, type Journey } from "./journey";
import type { WeekId } from "./project";
import type { SceneId } from "./scenes";

export const DEMO_LESSON = "E-04";
export const PARTS = ["open", "create", "access", "connect", "measure", "fairness", "close"] as const;
export type Part = (typeof PARTS)[number];

export const STEPS = [
  { id: "open", part: "open", seconds: 15 },
  { id: "roadmap", part: "create", seconds: 22 },
  { id: "lesson", part: "create", seconds: 18 },
  { id: "assets", part: "access", seconds: 12 },
  { id: "request", part: "access", seconds: 18 },
  { id: "matches", part: "connect", seconds: 12 },
  { id: "together", part: "connect", seconds: 18 },
  { id: "evidence", part: "measure", seconds: 8 },
  { id: "profile", part: "measure", seconds: 12 },
  { id: "connection", part: "fairness", seconds: 15 },
  { id: "offline", part: "fairness", seconds: 20 },
  { id: "close", part: "close", seconds: 10 },
] as const satisfies readonly { id: string; part: Part; seconds: number }[];
export type StepId = (typeof STEPS)[number]["id"];
export const TOTAL_SECONDS = STEPS.reduce((n, s) => n + s.seconds, 0);
export const stepIndex = (id: StepId) => STEPS.findIndex((s) => s.id === id);
/** When a step should begin, in seconds. */
export const startOf = (index: number) => STEPS.slice(0, index).reduce((n, s) => n + s.seconds, 0);

/** The project week each step belongs to. The others are about the whole project. */
export const WEEK_OF: Partial<Record<StepId, WeekId>> = {
  lesson: "investigate", assets: "investigate", request: "investigate",
  matches: "innovate", together: "innovate",
  evidence: "communicate", profile: "communicate",
};

/** The photographs that play once after a step's action. The other steps show the first one, still. */
export const FILMS: Partial<Record<StepId, readonly SceneId[]>> = {
  roadmap: ["create-1", "create-1-laptop", "create-2"],
  lesson: ["create-3", "create-4"],
  assets: ["access-1"],
  request: ["access-1", "access-2", "access-3"],
  matches: ["connect-1", "connect-4"],
  together: ["connect-2", "connect-3", "measure-3"],
  evidence: ["measure-1"],
  profile: ["measure-1", "measure-2"],
  connection: ["fairness-1", "fairness-2"],
  offline: ["fairness-3"],
};

/** The invented student whose one score has no evidence yet, and the evidence the teacher then records. */
export const STUDENT = "S-10";
export const GAP = { domain: "decision", occasion: "post", evidence: "evaluation" } as const;
export function withEvidence(records: StudentRecord[], on: boolean): StudentRecord[] {
  const mark = records.find((r) => r.id === STUDENT)![GAP.occasion][GAP.domain];
  return withMark(records, STUDENT, GAP.occasion, GAP.domain, { ...mark, evidence: on ? [GAP.evidence] : [] });
}

/** The class at a step. "request" and later: the simulated kit has reached the classroom. */
export const showcaseJourney = (index: number, startedAt: number): Journey => ({
  ...COOL_SCHOOL_JOURNEY,
  step: index >= stepIndex("request") ? 5 : 0,
  gsca: index >= stepIndex("profile") ? withEvidence(SYNTHETIC_RECORDS, true) : SYNTHETIC_RECORDS,
  demo: { step: index, startedAt },
});

/** The step written in an address, so that a refresh in the middle of a presentation can continue. */
export function stepInAddress(href: string): number | null {
  const n = Number(/[?&]step=(\d{1,2})\b/.exec(href)?.[1] ?? NaN);
  return n >= 1 && n <= STEPS.length ? n - 1 : null;
}
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, "0")}`;
