/**
 * Create-form state and the friendly checks shown while the teacher fills it in.
 *
 * These checks are hints only (ARCHITECTURE 2): the server checks everything
 * again with lib/schema.ts before a lesson is generated (T04).
 */
import type { Lang } from "./i18n";
import type { LessonInput } from "./schema";

export type Theme = LessonInput["theme"];
export type Proficiency = LessonInput["proficiency"];

export type FormValues = {
  form: 1 | 2 | 3 | null;
  topicId: string;
  learningStandardId: string;
  durationMinutes: string; // as typed by the teacher
  proficiency: Proficiency | "";
  theme: Theme | "";
  materialsSelected: string[];
  materialsOther: string;
  language: Lang;
};

export type FormLimits = { min: number; max: number; defaultMinutes: number; materialsMaxChars: number };

export type FieldKey =
  | "form"
  | "topic"
  | "standard"
  | "duration"
  | "proficiency"
  | "theme"
  | "materialsOther"
  | "language";

/** Field order on the page; the error summary lists problems in this order. */
export const FIELD_ORDER: FieldKey[] = [
  "form",
  "topic",
  "standard",
  "duration",
  "proficiency",
  "theme",
  "materialsOther",
  "language",
];

export function initialValues(lang: Lang, limits: FormLimits): FormValues {
  return {
    form: null,
    topicId: "",
    learningStandardId: "",
    durationMinutes: String(limits.defaultMinutes),
    proficiency: "mixed",
    theme: "",
    materialsSelected: [],
    materialsOther: "",
    language: lang,
  };
}

/** Changing the form clears the topic and standard, which belong to the old form (F02). */
export function withForm(values: FormValues, form: 1 | 2 | 3): FormValues {
  if (values.form === form) return values;
  return { ...values, form, topicId: "", learningStandardId: "" };
}

/** Changing the topic clears the standard, which belongs to the old topic (F02). */
export function withTopic(values: FormValues, topicId: string): FormValues {
  if (values.topicId === topicId) return values;
  return { ...values, topicId, learningStandardId: "" };
}

export function validateForm(values: FormValues, limits: FormLimits): FieldKey[] {
  const problems = new Set<FieldKey>();
  if (values.form === null) problems.add("form");
  if (!values.topicId) problems.add("topic");
  if (!values.learningStandardId) problems.add("standard");

  const raw = values.durationMinutes.trim();
  const minutes = Number(raw);
  if (!/^\d+$/.test(raw) || minutes < limits.min || minutes > limits.max) problems.add("duration");

  if (!values.proficiency) problems.add("proficiency");
  if (!values.theme) problems.add("theme");
  if (values.materialsOther.trim().length > limits.materialsMaxChars) problems.add("materialsOther");
  if (values.language !== "ms" && values.language !== "en") problems.add("language");

  return FIELD_ORDER.filter((k) => problems.has(k));
}

/** The request body for POST /api/generate (T04), once the form is valid. */
export function toLessonInput(values: FormValues): LessonInput {
  if (values.form === null || !values.proficiency || !values.theme) {
    throw new Error("toLessonInput called on an incomplete form");
  }
  return {
    form: values.form,
    topicId: values.topicId,
    learningStandardId: values.learningStandardId,
    durationMinutes: Number(values.durationMinutes.trim()),
    theme: values.theme,
    proficiency: values.proficiency,
    materials: { selected: values.materialsSelected, other: values.materialsOther.trim() },
    language: values.language,
  };
}
