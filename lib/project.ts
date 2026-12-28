/**
 * Guided ESD Project-Based Learning (SPEC 18.20): one proposed four-week project around the existing
 * Cool School lesson. PBL is how the four pillars connect; it is not a fifth pillar. This file says
 * only when each week happens and which working screen it uses. It is a plan, not a project manager:
 * nothing here is saved, tracked or scored. A specialist kit, if one is borrowed, is needed only in the weeks
 * marked "here"; a three-week loan covers weeks 2 to 4 and does not limit the project.
 */
import type { SceneId } from "./scenes";

export const WEEKS = [
  { id: "discover", minutes: 60, kit: "before", open: ["lesson", "measure"], scene: "create-2" },
  { id: "investigate", minutes: 120, kit: "here", open: ["lesson", "kit"], scene: "create-4" },
  { id: "innovate", minutes: 120, kit: "here", open: ["lesson", "connect"], scene: "measure-3" },
  { id: "communicate", minutes: 60, kit: "back", open: ["lesson", "measure"], scene: "measure-1" },
] as const satisfies readonly { id: string; minutes: number; kit: "before" | "here" | "back"; open: readonly ("lesson" | "kit" | "connect" | "measure")[]; scene: SceneId }[];
export type WeekId = (typeof WEEKS)[number]["id"];
export type OpenId = (typeof WEEKS)[number]["open"][number];

export const PROJECT_MINUTES = WEEKS.reduce((n, w) => n + w.minutes, 0);
export const OPEN_PATH = { kit: "/kit", connect: "/connect", measure: "/measure" } as const satisfies Record<Exclude<OpenId, "lesson">, string>;
/** The only week whose teaching materials exist in full. */
export const READY_WEEK: WeekId = "investigate";
