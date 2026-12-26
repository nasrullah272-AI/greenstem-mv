/** Which lesson the standalone copy carries. Changing the flagship means changing this ID. */
import type { Exemplar, LessonInput } from "@/lib/schema";
import { totalMinutes } from "@/lib/results";

export const STANDALONE_ID = "E-03"; // classroom heat lesson; water only after the 29 December gate (SPEC 18.6)

export function standaloneInput({ lesson, theme }: Exemplar): LessonInput {
  return {
    form: lesson.curriculum.form as LessonInput["form"],
    topicId: lesson.curriculum.recordId.replace(/-\d+$/, ""),
    learningStandardId: lesson.curriculum.recordId,
    durationMinutes: totalMinutes(lesson),
    theme,
    proficiency: "mixed",
    language: lesson.language,
  };
}
