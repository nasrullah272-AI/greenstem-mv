/**
 * Guided ESD Project-Based Learning (SPEC 18.20): one proposed four-week project around the existing
 * Cool School lesson. PBL is how the four pillars connect; it is not a fifth pillar. This file says
 * only when each week happens and which working screen it uses. It is a plan, not a project manager:
 * nothing here is saved, tracked or scored.
 */
export const WEEKS = [
  { id: "discover", minutes: 60, open: ["lesson", "measure"] },
  { id: "investigate", minutes: 120, open: ["lesson", "kit"] },
  { id: "innovate", minutes: 120, open: ["lesson", "connect"] },
  { id: "communicate", minutes: 60, open: ["lesson", "measure"] },
] as const satisfies readonly { id: string; minutes: number; open: readonly ("lesson" | "kit" | "connect" | "measure")[] }[];
export type WeekId = (typeof WEEKS)[number]["id"];
export type OpenId = (typeof WEEKS)[number]["open"][number];

export const PROJECT_MINUTES = WEEKS.reduce((n, w) => n + w.minutes, 0);
export const OPEN_PATH = { kit: "/kit", connect: "/connect", measure: "/measure" } as const satisfies Record<Exclude<OpenId, "lesson">, string>;
/** The only week whose teaching materials exist in full. */
export const READY_WEEK: WeekId = "investigate";
