/**
 * The hand-over from the journey to the Strategic Command Centre and Public Value Simulator (T16).
 * One place reads the shared record, so no later screen asks again. A measure nobody has taken is
 * null, never an estimate, and nothing here claims cause or cost-effectiveness.
 */
import { criterionOf, summarise } from "./gsca";
import { readinessOf, type Journey } from "./journey";
import { allocate, PARTNERS, requested } from "./mobilise";

export const MEASURES = ["activities", "teacherTime", "equipment", "partners", "equity", "costParticipant", "costCompetent"] as const;
export type Measure = (typeof MEASURES)[number];

export function impactInputs(j: Journey) {
  const readiness = readinessOf(j);
  const lines = readiness ? allocate(readiness, j.answers) : [];
  const partner = PARTNERS.find((p) => p.id === j.partnerId && p.topics.includes(j.classInfo?.topicId ?? ""));
  return {
    /** True for every value below: the class, partner and scores are invented. */
    synthetic: true as const,
    students: readiness ? j.answers.students! : null,
    pathway: readiness?.recommendations.pathway.chosen ?? null,
    equipmentLevel: readiness?.recommendations.resources.chosen ?? null,
    specialistWanted: readiness?.specialist.map((s) => s.item) ?? [],
    specialistRequested: requested(lines).map((l) => l.item).filter((i) => readiness?.specialist.some((s) => s.item === i)),
    partnerId: partner?.id ?? null,
    partnerArrangement: partner?.arrangement ?? null,
    gsca: j.gsca.length ? { summary: summarise(j.gsca), criterion: criterionOf(j.gsca) } : null,
    // Not measured by anything built so far. T16 may add labelled assumptions; it must not fill these in as results.
    activitiesPlanned: null as number | null,
    activitiesConducted: null as number | null,
    netTeacherMinutes: null as number | null,
    equipmentDaysUsed: null as number | null,
    costTotal: null as number | null,
  };
}
export type ImpactInputs = ReturnType<typeof impactInputs>;
