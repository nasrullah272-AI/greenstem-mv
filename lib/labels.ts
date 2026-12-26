/**
 * What a lesson is, and what its curriculum record is (SPEC 18.4).
 *
 * These are two separate facts and are always shown separately. "Reviewed" is
 * possible only with a named reviewer and a date, so a sample can never be
 * presented as a reviewed exemplar by accident.
 */
import { format, type Dictionary } from "./i18n";
import type { Exemplar, Lesson } from "./schema";

export type LessonLabel =
  | { origin: "mock" | "new_ai_draft" | "prior_ai_draft" }
  | { origin: "reviewed_exemplar"; reviewer: string; date: string };

/** The label of a fixed lesson in data/exemplars.json. Reviewed only with a name and a date; otherwise what it really is. */
export function exemplarLabel(e: Pick<Exemplar, "reviewStatus" | "reviewer" | "date" | "writtenBy">): LessonLabel {
  const reviewer = e.reviewer?.trim();
  const date = e.date?.trim();
  if (e.reviewStatus === "reviewed" && reviewer && date) return { origin: "reviewed_exemplar", reviewer, date };
  return { origin: e.writtenBy === "ai" ? "prior_ai_draft" : "mock" };
}

export type LabelText = { badge: string; short: string; notice: string };

export function lessonLabelText(label: LessonLabel, t: Dictionary["results"]): LabelText {
  const text = t.origins[label.origin];
  if (label.origin !== "reviewed_exemplar") return text;
  const values = { reviewer: label.reviewer, date: label.date };
  return { badge: text.badge, short: format(text.short, values), notice: format(text.notice, values) };
}

export function curriculumLabelText(status: Lesson["curriculum"]["validationStatus"], t: Dictionary["results"]) {
  return t.records[status];
}

/** One short line for slide footers and printed headers, e.g. "Output mock · Rekod kurikulum SAMPEL". */
export function labelLine(label: LessonLabel, lesson: Lesson, t: Dictionary["results"]): string {
  return `${t.origins[label.origin].badge} · ${curriculumLabelText(lesson.curriculum.validationStatus, t).badge}`;
}
