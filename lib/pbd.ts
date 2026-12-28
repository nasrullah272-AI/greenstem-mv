/**
 * MEASURE after 28 December 2026 (SPEC 18.26): ESD evidence inside the PBD a teacher already does. There is no
 * separate score, scale, total or form. PROPOSED guidance: not validated, and not a KPM standard.
 *
 * Two rules matter most. A Science TP is never turned into an ESD level. And a change is counted only for students
 * whose work was looked at both before and after, against one criterion agreed beforehand.
 */
import { z } from "zod";

/** UNESCO's names (2017). The app refers to these four; a learning activity uses only those it can really show. */
export const COMPETENCIES = ["systems-thinking", "critical-thinking", "integrated-problem-solving", "collaboration"] as const;
export type Competency = (typeof COMPETENCIES)[number];
/** The three that Cool School can give evidence for in one task. */
export const SELECTED = ["systems-thinking", "critical-thinking", "integrated-problem-solving"] as const satisfies readonly Competency[];
/** Tahap Penguasaan, used only to order the guide. */
export const TPS = [1, 2, 3, 4, 5, 6] as const;

/** Whole-class counts for one competency. No field for a student, name, score or TP. */
export const matchedSchema = z.strictObject({ matched: z.number().int().min(1), before: z.number().int().min(0), after: z.number().int().min(0) }).refine((x) => x.before <= x.matched && x.after <= x.matched);
export type Matched = z.infer<typeof matchedSchema>;
export type Change = { before: number; after: number; points: number };
/** Share showing the agreed criterion before and after, and the change in percentage points. Null for counts that cannot be true. */
export function changeOf(x: { matched: number; before: number; after: number }): Change | null {
  if (!matchedSchema.safeParse(x).success) return null;
  const share = (n: number) => (n / x.matched) * 100;
  return { before: share(x.before), after: share(x.after), points: share(x.after) - share(x.before) };
}
/** The owner's worked example. Invented: 30 students, one criterion for systems thinking. */
export const ILLUSTRATION: Matched = { matched: 30, before: 10, after: 24 };
/** Provisional: with fewer matched students, no class figure should be shared. One safeguard, not a guarantee of privacy. */
export const SMALLEST_GROUP = 5;

/** One decimal, with a sign for changes. A true zero has no sign. */
export const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1).replace(/\.0$/, "")}`;
export const oneDecimal = (n: number) => n.toFixed(1).replace(/\.0$/, "");

/**
 * Invented readings for the two comparable tasks: a control and two solutions, each changing one thing. One reading in
 * each table is odd on purpose, at the same minute, so that a careful student can question it.
 */
export const TASK_DATA = {
  minutes: [0, 5, 10, 15],
  before: { control: [29.0, 31.8, 34.1, 35.9], roof: [29.0, 30.2, 33.9, 32.0], shade: [29.0, 30.5, 31.9, 33.1] },
  after: { control: [30.0, 32.9, 35.2, 37.1], roof: [30.0, 31.6, 33.0, 34.2], shade: [30.0, 31.3, 35.1, 33.2] },
} as const;
