/**
 * Product Showcase (SPEC 18.19, 18.20): one teacher and one class through a proposed four-week project, in three minutes. A step says only which
 * part of the story is on screen. What appears is worked out by the same rules as the Teacher
 * Workspace, from the same synthetic class, and each step rebuilds that class, so a wrong click
 * never spoils the next one. No management view appears here.
 */
import { COOL_SCHOOL_JOURNEY, type Journey } from "./journey";
import type { WeekId } from "./project";
import type { SceneId } from "./scenes";

export const DEMO_LESSON = "E-04";
/** The showcase follows a school that already runs an energy programme, so it opens the edition that uses it. */
export const SHOW_LESSON = "E-05";
/** What such a school already has, by the project week that uses it (the same rule as lib/bridge.ts). */
export const PROGRAMME_ROWS = [
  { id: "patrol", week: "discover" },
  { id: "audit", week: "discover" },
  { id: "tools", week: "investigate" },
  { id: "committee", week: "communicate" },
] as const satisfies readonly { id: string; week: WeekId }[];
export const PARTS = ["open", "create", "access", "connect", "measure", "fairness", "close"] as const;
export type Part = (typeof PARTS)[number];

export const STEPS = [
  { id: "open", part: "open", seconds: 10 },
  { id: "start", part: "create", seconds: 8 },
  { id: "programme", part: "create", seconds: 12 },
  { id: "roadmap", part: "create", seconds: 18 },
  { id: "lesson", part: "create", seconds: 14 },
  { id: "assets", part: "access", seconds: 12 },
  { id: "request", part: "access", seconds: 18 },
  { id: "matches", part: "connect", seconds: 12 },
  { id: "together", part: "connect", seconds: 18 },
  { id: "evidence", part: "measure", seconds: 8 },
  { id: "profile", part: "measure", seconds: 12 },
  { id: "connection", part: "fairness", seconds: 12 },
  { id: "offline", part: "fairness", seconds: 16 },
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
  start: ["create-1"],
  programme: ["create-1-laptop"],
  roadmap: ["create-2"],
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

/** The class at a step. "request" and later: the simulated kit has reached the classroom. */
export const showcaseJourney = (index: number, startedAt: number, own = false): Journey => ({
  ...COOL_SCHOOL_JOURNEY,
  step: index >= stepIndex("request") ? 5 : 0,
  demo: { step: index, startedAt, own },
});

/** The step before or after. A teacher who starts from the curriculum ("own") never meets the programme step; forward from the choice follows the story. */
export function stepFrom(index: number, by: 1 | -1, own: boolean): { step: number; own: boolean } | null {
  const step = index + by;
  if (step < 0 || step >= STEPS.length) return null;
  if (STEPS[index]!.id === "start") return { step, own: false };
  return own && STEPS[step]!.id === "programme" ? { step: step + by, own: by > 0 } : { step, own };
}
/** The way in that an address remembers beside its step. */
export const ownInAddress = (href: string) => /[?&]own=1\b/.test(href);

/** The step written in an address, so that a refresh in the middle of a presentation can continue. */
export function stepInAddress(href: string): number | null {
  const n = Number(/[?&]step=(\d{1,2})\b/.exec(href)?.[1] ?? NaN);
  return n >= 1 && n <= STEPS.length ? n - 1 : null;
}
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, "0")}`;
