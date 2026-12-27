import type { FieldKey, FormLimits } from "@/lib/form";
import { dictionary, format, type Lang } from "@/lib/i18n";

/** Shared look and error text of the class questions, used by the lesson form and Classroom Readiness. */
export const FIELD_ID: Record<FieldKey, string> = {
  form: "field-form",
  topic: "field-topic",
  standard: "field-standard",
  duration: "field-duration",
  proficiency: "field-proficiency",
  theme: "field-theme",
  language: "field-language",
};

export const inputClass =
  "min-h-12 w-full rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-4 py-3 text-base text-ink aria-[invalid=true]:border-red-600 disabled:bg-paper disabled:text-muted";

// Options are real radio buttons, drawn as large buttons. Keyboard: arrows move, Space selects.
export const chipClass =
  "flex min-h-12 items-center justify-center rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-4 py-2.5 text-center font-semibold text-ink peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf peer-disabled:opacity-50";

export function fieldHelpers(lang: Lang, limits: FormLimits, errors: FieldKey[]) {
  const t = dictionary(lang).create;
  const errorText = (k: FieldKey) => (k === "duration" ? format(t.errors.duration, { min: limits.min, max: limits.max }) : t.errors[k]);
  return {
    errorText,
    errorFor: (k: FieldKey) =>
      errors.includes(k) ? (
        <p id={`${FIELD_ID[k]}-error`} className="mt-1 text-sm font-medium text-red-700">
          {errorText(k)}
        </p>
      ) : null,
    invalid: (k: FieldKey) => ({
      "aria-invalid": errors.includes(k) || undefined,
      "aria-describedby": errors.includes(k) ? `${FIELD_ID[k]}-error` : undefined,
    }),
  };
}
