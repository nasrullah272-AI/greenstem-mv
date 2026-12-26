/**
 * What each results tab shows, derived from the one lesson object (SPEC 5:
 * the summary is derived from the canonical lesson so the two can never disagree).
 */
import type { Lesson } from "./schema";

export type StudentWorksheet = {
  title: string;
  subtitle: { form: number; topic: string };
  instructions: string[];
  sections: Lesson["worksheet"]["sections"];
};

/**
 * Everything the student worksheet may show, built ONLY from the worksheet
 * field plus the form and topic for its header. Teacher answers, the rubric
 * and the decision task are never read here, so they cannot leak to students.
 */
export function studentWorksheet(lesson: Lesson): StudentWorksheet {
  return {
    title: lesson.worksheet.title,
    subtitle: { form: lesson.curriculum.form, topic: lesson.curriculum.topicTitle },
    instructions: lesson.worksheet.instructions,
    sections: lesson.worksheet.sections,
  };
}

/**
 * What may be claimed about a decision option. In a lesson with a challenge every option
 * has a status, and a missing mark counts as "not tested": the cautious reading. Lessons
 * without a challenge have no status to show.
 */
export function optionStatus(lesson: Lesson, option: Lesson["decisionMaking"]["options"][number]): "model_test" | "not_tested" | null {
  return option.testStatus ?? (lesson.challenge ? "not_tested" : null);
}

export function totalMinutes(lesson: Lesson): number {
  return lesson.teachingSequence.reduce((sum, s) => sum + s.minutes, 0);
}

export function stagesMinutes(lesson: Lesson, stageIds: readonly string[]): number {
  return lesson.teachingSequence.reduce((sum, s) => sum + (stageIds.includes(s.id) ? s.minutes : 0), 0);
}

export function stageName(lesson: Lesson, stageId: string): string {
  return lesson.teachingSequence.find((s) => s.id === stageId)?.name ?? stageId;
}
