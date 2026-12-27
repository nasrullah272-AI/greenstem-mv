"use client";

import { PROFICIENCIES } from "@/lib/data-schema";
import { withForm, withTopic, type FieldKey, type FormLimits, type FormValues } from "@/lib/form";
import { dictionary, type Lang } from "@/lib/i18n";
import { chipClass, FIELD_ID, fieldHelpers, inputClass } from "./fields";
import type { useCurriculumLists } from "./useCurriculumLists";

type Props = { lang: Lang; values: FormValues; onChange: (next: FormValues) => void; errors: FieldKey[]; limits: FormLimits };

/** Form, topic and learning standard. The same questions in Classroom Readiness and the lesson form. */
export function CurriculumPicker({ lang, values, onChange, errors, limits, available, lists }: Props & { available: boolean; lists: ReturnType<typeof useCurriculumLists> }) {
  const t = dictionary(lang).create;
  const { errorFor, invalid } = fieldHelpers(lang, limits, errors);
  const { topics, standards, topicLoad, standardLoad } = lists;
  const selectedStandard = standards.find((s) => s.id === values.learningStandardId);
  const anySample = topics.some((x) => x.isSample) || standards.some((x) => x.isSample);
  return (
    <>
        <fieldset id={FIELD_ID.form} {...invalid("form")}>
          <legend className="mb-3 font-semibold">{t.form}</legend>
          <div className="grid grid-cols-3 gap-2.5">
            {([1, 2, 3] as const).map((f) => (
              <label key={f} className="cursor-pointer">
                <input
                  type="radio"
                  name="form"
                  value={f}
                  checked={values.form === f}
                  onChange={() => onChange(withForm(values, f))}
                  disabled={!available}
                  className="peer sr-only"
                />
                <span className={chipClass}>
                  <span className="hidden sm:inline">{t.form}&nbsp;</span>
                  {f}
                </span>
              </label>
            ))}
          </div>
          {errorFor("form")}
        </fieldset>

        <div>
          <label htmlFor={FIELD_ID.topic} className="mb-2 block font-semibold">
            {t.topic}
          </label>
          <select
            id={FIELD_ID.topic}
            value={values.topicId}
            onChange={(e) => onChange(withTopic(values, e.target.value))}
            disabled={values.form === null || topicLoad === "loading"}
            className={inputClass}
            {...invalid("topic")}
          >
            <option value="">{topicLoad === "loading" ? t.topicLoading : t.topicPlaceholder}</option>
            {topics.map((x) => (
              <option key={x.topicId} value={x.topicId}>
                {x.title}
              </option>
            ))}
          </select>
          {topicLoad === "error" && <p className="mt-1 text-sm text-red-700">{t.loadError}</p>}
          {errorFor("topic")}
        </div>

        <div>
          <label htmlFor={FIELD_ID.standard} className="mb-2 block font-semibold">
            {t.standard}
          </label>
          <select
            id={FIELD_ID.standard}
            value={values.learningStandardId}
            onChange={(e) => onChange({ ...values, learningStandardId: e.target.value })}
            disabled={!values.topicId || standardLoad === "loading"}
            className={inputClass}
            {...invalid("standard")}
          >
            <option value="">{values.topicId ? t.standardPlaceholder : t.standardFirst}</option>
            {standards.map((s) => (
              <option key={s.id} value={s.id}>
                {s.learningStandardCode} · {s.learningStandardText}
              </option>
            ))}
          </select>
          {!values.topicId && <p className="mt-1 text-sm text-muted">{t.standardHint}</p>}
          {standardLoad === "error" && <p className="mt-1 text-sm text-red-700">{t.loadError}</p>}
          {errorFor("standard")}

          {selectedStandard && (
            <div className="mt-3 flex items-start gap-3 rounded-lg border-[1.5px] border-leaf bg-[#f7fbf6] p-4">
              <span className="shrink-0 rounded-md bg-brand px-2 py-1 font-mono text-sm font-bold text-white">
                {selectedStandard.learningStandardCode}
              </span>
              <div className="min-w-0">
              <p>{selectedStandard.learningStandardText}</p>
              <p className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded bg-brand-soft px-2 py-0.5 font-semibold text-brand">
                  {t.edition}: {selectedStandard.edition}
                </span>
                {selectedStandard.isSample && (
                  <span className="rounded bg-sun-soft px-2 py-0.5 font-bold text-[#7a4b00]">{t.sampleLabel}</span>
                )}
                {selectedStandard.isUnofficialTranslation && (
                  <span className="rounded bg-white px-2 py-0.5 ring-1 ring-line">{t.unofficialTranslation}</span>
                )}
              </p>
              </div>
            </div>
          )}
          {anySample && <p className="mt-2 text-xs text-muted">{t.validatedOnly}</p>}
        </div>
    </>
  );
}

/** Lesson time and student ability. */
export default function ClassFields({ lang, values, onChange, errors, limits }: Props) {
  const t = dictionary(lang).create;
  const { errorFor, invalid } = fieldHelpers(lang, limits, errors);
  return (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={FIELD_ID.duration} className="mb-2 block font-semibold">
              {t.duration}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={FIELD_ID.duration}
                type="number"
                inputMode="numeric"
                min={limits.min}
                max={limits.max}
                step={5}
                value={values.durationMinutes}
                onChange={(e) => onChange({ ...values, durationMinutes: e.target.value })}
                className={`${inputClass} max-w-28`}
                {...invalid("duration")}
              />
              <span className="text-muted">{t.minutes}</span>
            </div>
            {errorFor("duration")}
          </div>

          <fieldset id={FIELD_ID.proficiency} {...invalid("proficiency")}>
            <legend className="mb-2 font-semibold">{t.proficiency}</legend>
            <div className="grid grid-cols-2 gap-2">
              {PROFICIENCIES.map((p) => (
                <label key={p} className="cursor-pointer">
                  <input
                    type="radio"
                    name="proficiency"
                    value={p}
                    checked={values.proficiency === p}
                    onChange={() => onChange({ ...values, proficiency: p })}
                    className="peer sr-only"
                  />
                  <span className={chipClass}>{t.proficiencyOptions[p]}</span>
                </label>
              ))}
            </div>
            {errorFor("proficiency")}
          </fieldset>
        </div>
  );
}
