/** Which ready-made lessons an offline pack may carry. */
import { exemplarLabel } from "../labels";
import { totalMinutes } from "../results";
import { exemplarsFileSchema, type Exemplar, type LessonInput } from "../schema";

/** The choices a fixed lesson corresponds to, so it opens like any other lesson. */
export function exemplarInput({ lesson, theme }: Exemplar): LessonInput {
  return {
    form: lesson.curriculum.form as LessonInput["form"],
    topicId: lesson.curriculum.recordId.replace(/-\d+$/, ""),
    learningStandardId: lesson.curriculum.recordId,
    durationMinutes: totalMinutes(lesson),
    theme,
    proficiency: "mixed",
    language: lesson.language,
    ...(lesson.challenge ? { pathway: lesson.challenge.pathway } : {}),
  };
}

/** Production needs both: a reviewed exemplar, and a validated curriculum record. */
export function packLessons(data: unknown, { production }: { production: boolean }) {
  return exemplarsFileSchema
    .parse(data)
    .filter((e) => !production || (exemplarLabel(e).origin === "reviewed_exemplar" && e.lesson.curriculum.validationStatus === "validated"))
    .sort((a, b) => Number(b.lesson.challenge !== undefined) - Number(a.lesson.challenge !== undefined)) // the flagship first
    .map((exemplar) => ({ exemplar, input: exemplarInput(exemplar) }));
}
