/**
 * Two ways into one builder (SPEC 18.24, Part 2). A teacher starts from a curriculum topic or from a
 * programme the school already runs; both lead to the same plan and the same lesson form.
 * Fixed rules only. Nothing here is saved, sent, retrieved from a programme, or checked against an official DSKP.
 */
import type { Theme } from "./form";
import type { Lang } from "./i18n";
import { BRIDGE_TEXT } from "./i18n/bridge";
import type { Competency } from "./pbd";
import type { WeekId } from "./project";

/** Everyday sustainability contexts, each with the lesson form's theme and the sample topics it may suit. */
export const CONTEXTS = [
  { id: "energy", theme: "energy", topics: ["f2-haba-suhu", "f3-elektrik-tenaga"] },
  { id: "waste", theme: "waste", topics: ["f3-bahan-kitar-semula"] },
  { id: "water", theme: "water", topics: ["f1-air-larutan"] },
  { id: "garden", theme: "biodiversity", topics: ["f2-ekosistem", "f1-sel-organisma"] },
  { id: "biodiversity", theme: "biodiversity", topics: ["f2-ekosistem", "f1-sel-organisma"] },
  { id: "food", theme: "waste", topics: ["f3-bahan-kitar-semula", "f2-ekosistem"] },
] as const satisfies readonly { id: string; theme: Theme; topics: readonly string[] }[];
export type ContextId = (typeof CONTEXTS)[number]["id"];
export type TopicId = (typeof CONTEXTS)[number]["topics"][number];

/** Names a teacher may recognise. A name is optional and never means a partnership. */
export const PROGRAMMES = ["ecoSchools", "slaas", "agency", "ngo", "school", "other"] as const;
export type ProgrammeId = (typeof PROGRAMMES)[number];

/** What a school may already have, the lesson stage it helps, and the sustainability competency it can give evidence for. */
export const RESOURCES = [
  { id: "materials", stage: "evaluate", competency: "systems-thinking" },
  { id: "activities", stage: "explore", competency: "collaboration" },
  { id: "records", stage: "engage", competency: "critical-thinking" },
  { id: "facilities", stage: "explore", competency: "critical-thinking" },
  { id: "partners", stage: "evaluate", competency: "integrated-problem-solving" },
] as const satisfies readonly { id: string; stage: Stage; competency: Competency }[];
export type Stage = "engage" | "explore" | "explain" | "elaborate" | "evaluate";
export type ResourceId = (typeof RESOURCES)[number]["id"];

export type HasProgramme = "yes" | "no" | "unsure";
/** What the teacher said. Held in this tab's memory only. */
export type Bridge = {
  start: "curriculum" | "programme";
  has: HasProgramme | null;
  programme: ProgrammeId | null;
  /** The teacher's own words. Shown back to the teacher; never sent to the AI. */
  activity: string;
  resources: ResourceId[];
  context: ContextId | "other" | null;
  form: 1 | 2 | 3 | null;
  topicId: string | null;
};
export const ACTIVITY_MAX = 120;
export const newBridge = (start: Bridge["start"]): Bridge => ({ start, has: start === "programme" ? "yes" : null, programme: null, activity: "", resources: [], context: null, form: null, topicId: null });

export const contextOf = (id: Bridge["context"]) => CONTEXTS.find((c) => c.id === id) ?? null;
/** Contexts that may suit a topic. */
export const contextsFor = (topicId: string | null) => CONTEXTS.filter((c) => (c.topics as readonly string[]).includes(topicId ?? ""));
export const formOf = (topicId: string) => Number(topicId.charAt(1)) as 1 | 2 | 3;

/** The plan can be shown once there is a topic and a context, and the programme question has an answer. */
export const planReady = (b: Bridge) => b.topicId !== null && b.context !== null && b.has !== null;

const ORDER: Stage[] = ["engage", "explore", "explain", "elaborate", "evaluate"];
/** Uses a school's own resources only when it says it has a programme, in the order of the lesson. */
export const usesOf = (b: Bridge) => (b.has === "yes" ? RESOURCES.filter((r) => b.resources.includes(r.id)).sort((x, y) => ORDER.indexOf(x.stage) - ORDER.indexOf(y.stage)) : []);

/** The two finished lessons. Every other choice opens the lesson form, and the screen says so. */
export const COOL_SCHOOL = { plain: "E-04", programme: "E-05" } as const;
export function preparedFor(b: Bridge): (typeof COOL_SCHOOL)[keyof typeof COOL_SCHOOL] | null {
  if (b.topicId !== "f2-haba-suhu" || b.context !== "energy") return null;
  return b.has === "yes" ? COOL_SCHOOL.programme : COOL_SCHOOL.plain;
}

/** The project week in which each part of a lesson happens. */
export const WEEK_OF: Record<Stage, WeekId> = { engage: "discover", explore: "investigate", explain: "investigate", elaborate: "innovate", evaluate: "communicate" };
/** The school's programme as things students do, by lesson stage. Empty when there is no programme or it belongs to another topic. */
export function programmeLines(b: Bridge | null, topicId: string, lang: Lang): Partial<Record<Stage, string[]>> {
  if (!b || b.has !== "yes" || b.topicId !== topicId) return {};
  const t = BRIDGE_TEXT[lang];
  const own = b.context && b.context !== "other" ? t.contexts[b.context].uses : t.usesOther;
  const mark = (x: string) => `${t.programme}: ${x}`;
  const out: Partial<Record<Stage, string[]>> = {};
  if (b.activity.trim()) out.engage = [mark(t.usesActivity.replace("{activity}", b.activity.trim()))];
  for (const r of usesOf(b)) out[r.stage] = [...(out[r.stage] ?? []), mark(own[r.id])];
  return out;
}
/** The programme's name for a heading: what the teacher picked, or its theme. */
export function programmeName(b: Bridge | null, topicId: string, lang: Lang): string | null {
  if (!b || b.has !== "yes" || b.topicId !== topicId) return null;
  const t = BRIDGE_TEXT[lang];
  const theme = b.context && b.context !== "other" ? t.contexts[b.context].name : t.otherTheme;
  return b.programme ? `${t.programmes[b.programme]} · ${theme}` : theme;
}
