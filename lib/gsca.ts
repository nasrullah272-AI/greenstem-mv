/**
 * GSCA, the GreenSTEM Sustainability Competency Assessment (T18, SPEC 18.3 and 18.16).
 * A PROPOSED, UNVALIDATED framework. Pure arithmetic: no AI, no request, nothing stored.
 *
 * Two rules matter most. Zero is a performance somebody saw; missing is not a score. And a
 * total exists only when all five domains have both a score and evidence for it.
 */
import { z } from "zod";
import recordsJson from "../data/gsca.synthetic.json";

/** Which evidence can support which domain. Each kind belongs to one domain, so nothing is counted twice. */
export const EVIDENCE = {
  knowledge: ["hypothesis", "explanation"],
  reasoning: ["design", "observations", "interpretation"],
  values: ["tradeoffs"],
  decision: ["evaluation", "recommendation"],
  collaboration: ["contribution", "communication"],
} as const;
export type Domain = keyof typeof EVIDENCE;
export const DOMAINS = Object.keys(EVIDENCE) as Domain[];
export type Evidence = (typeof EVIDENCE)[Domain][number];
export const SCORES = [0, 1, 2, 3, 4] as const;
export type Score = (typeof SCORES)[number];
export const MAX_TOTAL = DOMAINS.length * 4;
export const OCCASIONS = ["pre", "post"] as const;
export type Occasion = (typeof OCCASIONS)[number];

const mark = <D extends Domain>(d: D) =>
  z.strictObject({ score: z.literal(SCORES).nullable(), evidence: z.array(z.enum(EVIDENCE[d] as unknown as [Evidence, ...Evidence[]])) });
const assessmentSchema = z.strictObject({
  knowledge: mark("knowledge"), reasoning: mark("reasoning"), values: mark("values"), decision: mark("decision"), collaboration: mark("collaboration"),
});
/** Only invented identifiers fit: there is no field for a name, school or note. */
export const recordSchema = z.strictObject({
  id: z.string().regex(/^S-\d\d$/),
  group: z.number().int().min(1).max(12),
  synthetic: z.literal(true),
  pre: assessmentSchema,
  post: assessmentSchema,
});
export type Mark = { score: Score | null; evidence: Evidence[] };
export type Assessment = Record<Domain, Mark>;
export type StudentRecord = z.infer<typeof recordSchema>;
export const SYNTHETIC_RECORDS: StudentRecord[] = z.array(recordSchema).parse(recordsJson);

/** "assessed" needs a score and at least one piece of evidence. */
export type State = "assessed" | "noEvidence" | "missing";
export const stateOf = (m: Mark): State => (m.score === null ? "missing" : m.evidence.length === 0 ? "noEvidence" : "assessed");

export type Result = { complete: boolean; assessed: number; open: Domain[]; total: number | null; percent: number | null };
export function resultOf(a: Assessment): Result {
  const open = DOMAINS.filter((d) => stateOf(a[d]) !== "assessed");
  const complete = open.length === 0;
  const total = complete ? DOMAINS.reduce((n, d) => n + a[d].score!, 0) : null;
  return { complete, assessed: DOMAINS.length - open.length, open, total, percent: total === null ? null : (total / MAX_TOTAL) * 100 };
}

/** Change in percentage points, or null if either occasion is incomplete. */
export function changeOf(r: StudentRecord): number | null {
  const [a, b] = [resultOf(r.pre).percent, resultOf(r.post).percent];
  return a === null || b === null ? null : b - a;
}
export type Direction = "improved" | "same" | "declined" | "incomplete";
export const directionOf = (r: StudentRecord): Direction => {
  const c = changeOf(r);
  return c === null ? "incomplete" : c > 0 ? "improved" : c < 0 ? "declined" : "same";
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export type Summary = {
  students: number;
  /** Complete on both occasions. Every average uses these students only. */
  matched: number;
  counts: Record<Direction, number>;
  pre: number | null;
  post: number | null;
  change: number | null;
  domains: Record<Domain, { pre: number | null; post: number | null }>;
  /** Domain assessments with a score and evidence, out of all that were planned. */
  assessed: number;
  planned: number;
};
export function summarise(records: StudentRecord[]): Summary {
  const matched = records.filter((r) => changeOf(r) !== null);
  const counts: Summary["counts"] = { improved: 0, same: 0, declined: 0, incomplete: 0 };
  for (const r of records) counts[directionOf(r)]++;
  return {
    students: records.length,
    matched: matched.length,
    counts,
    pre: mean(matched.map((r) => resultOf(r.pre).percent!)),
    post: mean(matched.map((r) => resultOf(r.post).percent!)),
    change: mean(matched.map((r) => changeOf(r)!)),
    domains: Object.fromEntries(DOMAINS.map((d) => [d, { pre: mean(matched.map((r) => r.pre[d].score!)), post: mean(matched.map((r) => r.post[d].score!)) }])) as Summary["domains"],
    assessed: records.reduce((n, r) => n + resultOf(r.pre).assessed + resultOf(r.post).assessed, 0),
    planned: records.length * OCCASIONS.length * DOMAINS.length,
  };
}

/** What to teach next: the domains with the lowest score, if the picture is complete. It changes no score, and says nothing when all are at the top. */
export function nextFocus(a: Assessment): Domain[] {
  if (!resultOf(a).complete) return [];
  const low = Math.min(...DOMAINS.map((d) => a[d].score!));
  return low === 4 ? [] : DOMAINS.filter((d) => a[d].score === low);
}

/** Groups in which every fully assessed member (two or more) has the same five scores: a prompt to look again. */
export function sameScoreGroups(records: StudentRecord[], occasion: Occasion): number[] {
  const groups = [...new Set(records.map((r) => r.group))];
  return groups.filter((g) => {
    const rows = records.filter((r) => r.group === g && resultOf(r[occasion]).complete).map((r) => DOMAINS.map((d) => r[occasion][d].score).join());
    return rows.length > 1 && new Set(rows).size === 1;
  });
}

/** Proposed criterion for "reached the competency": at least 2 in every domain after the lesson. Not a standard. */
export const CRITERION = 2;
export function criterionOf(records: StudentRecord[]) {
  const complete = records.filter((r) => resultOf(r.post).complete);
  return { reached: complete.filter((r) => DOMAINS.every((d) => r.post[d].score! >= CRITERION)).length, assessed: complete.length, unknown: records.length - complete.length };
}

/** Sets one mark without touching anything else. */
export const withMark = (records: StudentRecord[], id: string, occasion: Occasion, domain: Domain, value: Mark): StudentRecord[] =>
  records.map((r) => (r.id === id ? { ...r, [occasion]: { ...r[occasion], [domain]: value } } : r));
