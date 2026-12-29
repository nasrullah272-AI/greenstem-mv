/**
 * The sections a teacher can edit or regenerate one at a time (SPEC 6; TICKETS T10).
 *
 * A section is one or more lesson fields that belong together: objectives come
 * with their success criteria; the ESD/SDG section carries the competencies and
 * the science bridge. Curriculum and sources are server-owned and never a section.
 * Shared by the browser (editing, merging) and the server (regenerating, checking).
 */
import { EDITABLE_SECTIONS, lessonSchema, REGENERABLE_SECTIONS, type Lesson } from "./schema";

export type SectionId = (typeof EDITABLE_SECTIONS)[number];
/** What an adapted copy adds is never a section: it is worked out, not written. */
export type LessonKey = Exclude<keyof Lesson, "enrichment" | "adapted" | "manual">;

export const SECTION_IDS: readonly SectionId[] = EDITABLE_SECTIONS;

export const canRegenerate = (id: SectionId) => (REGENERABLE_SECTIONS as readonly string[]).includes(id);

export const SECTION_KEYS = {
  objectives: ["objectives", "successCriteria"],
  esdSdgAlignment: ["esdSdgAlignment", "esdCompetencies", "scienceBridge"],
  teachingSequence: ["teachingSequence"],
  materialsPreparation: ["materialsPreparation"],
  decisionMaking: ["decisionMaking"],
  formativeAssessment: ["formativeAssessment"],
  differentiation: ["differentiation"],
  worksheet: ["worksheet"],
  rubric: ["rubric"],
  teacherAnswers: ["teacherAnswers"],
  crossCurricularStem: ["crossCurricularStem"],
  homeworkExtension: ["homeworkExtension"],
  challenge: ["challenge"],
} as const satisfies Record<SectionId, readonly LessonKey[]>;

/** Which sections each results tab shows, for the per-tab edit and regenerate buttons. */
export const TAB_SECTIONS = {
  summary: ["objectives", "esdSdgAlignment", "materialsPreparation"],
  guide: ["challenge", "teachingSequence", "materialsPreparation", "differentiation", "crossCurricularStem", "homeworkExtension"],
  decision: ["decisionMaking", "worksheet"],
  assessment: ["formativeAssessment", "rubric", "teacherAnswers"],
} as const satisfies Record<string, readonly SectionId[]>;

export type SectionValue = Partial<Lesson>;

/** The teacher's optional "what should change?" when regenerating: short enough to stay a note. */
export const INSTRUCTION_MAX = 300;

export function isSectionId(value: unknown): value is SectionId {
  return typeof value === "string" && (SECTION_IDS as readonly string[]).includes(value);
}

/** The schema for one section's fields, from the single lesson schema. */
export function sectionSchema(id: SectionId) {
  const mask = Object.fromEntries(SECTION_KEYS[id].map((k) => [k, true as const])) as Partial<
    Record<LessonKey, true>
  >;
  return lessonSchema.pick(mask);
}

/** A copy of one section's fields from a lesson. */
export function pickSection(lesson: Lesson, id: SectionId): SectionValue {
  const out: Record<string, unknown> = {};
  for (const key of SECTION_KEYS[id]) if (lesson[key] !== undefined) out[key] = structuredClone(lesson[key]);
  return out as SectionValue;
}

/** A new lesson with one section replaced and everything else, including edits, untouched. */
export function mergeSection(lesson: Lesson, id: SectionId, value: SectionValue): Lesson {
  const next: Lesson = { ...lesson };
  for (const key of SECTION_KEYS[id]) {
    if (key in value) (next as Record<string, unknown>)[key] = structuredClone(value[key]);
  }
  return next;
}

/**
 * The AI rewrites a worksheet's words, never its drawings and answer spaces (SPEC 18.11). They are
 * put back only under the same heading: a new heading may mean a new task, and the wrong table
 * there would mislead students. The teacher is told to check (visuals_check).
 */
export function keepVisuals(lesson: Lesson, id: SectionId, value: SectionValue): SectionValue {
  if (id !== "worksheet" || !value.worksheet) return value;
  const old = lesson.worksheet.sections;
  const sections = value.worksheet.sections.map((s) => {
    const from = old.find((o) => o.heading === s.heading);
    return { ...s, ...(from?.picture ? { picture: from.picture } : {}), ...(from?.space ? { space: from.space } : {}), ...(from?.records ? { records: from.records } : {}) };
  });
  return { ...value, worksheet: { ...value.worksheet, sections } };
}
