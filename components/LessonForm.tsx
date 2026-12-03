"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useLessonState } from "@/components/LessonState";
import { PROFICIENCIES, THEMES } from "@/lib/data-schema";
import {
  initialValues,
  toLessonInput,
  validateForm,
  withForm,
  withTopic,
  type FieldKey,
  type FormLimits,
  type FormValues,
} from "@/lib/form";
import type { Bilingual } from "@/lib/errors";
import { dictionary, format, type Lang } from "@/lib/i18n";
import type { Lesson } from "@/lib/schema";

type Topic = { topicId: string; title: string; edition: string; isSample: boolean };
type Standard = {
  id: string;
  learningStandardCode: string;
  learningStandardText: string;
  contentStandardCode: string;
  contentStandardText: string;
  edition: string;
  isSample: boolean;
  isUnofficialTranslation: boolean;
};
type Load = "idle" | "loading" | "error";

type Props = {
  lang: Lang;
  limits: FormLimits;
  materials: { id: string; name: string }[];
  curriculumAvailable: boolean;
};

const FIELD_ID: Record<FieldKey, string> = {
  form: "field-form",
  topic: "field-topic",
  standard: "field-standard",
  duration: "field-duration",
  proficiency: "field-proficiency",
  theme: "field-theme",
  materialsOther: "field-materials-other",
  language: "field-language",
};

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-ink aria-[invalid=true]:border-red-600 disabled:bg-paper disabled:text-muted";

export default function LessonForm({ lang, limits, materials, curriculumAvailable }: Props) {
  const t = dictionary(lang).create;
  const [values, setValues] = useState<FormValues>(() => initialValues(lang, limits));
  const [topics, setTopics] = useState<Topic[]>([]);
  const [standards, setStandards] = useState<Standard[]>([]);
  const [topicLoad, setTopicLoad] = useState<Load>("idle");
  const [standardLoad, setStandardLoad] = useState<Load>("idle");
  const [errors, setErrors] = useState<FieldKey[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState<{ message: string; reference: string | null } | null>(null);
  const router = useRouter();
  const { setCurrent } = useLessonState();
  const latest = useRef(0); // ignores slow answers to an earlier choice
  const summaryRef = useRef<HTMLDivElement>(null);

  const update = (next: FormValues) => {
    setValues(next);
    setRequestError(null);
    if (submitted) setErrors(validateForm(next, limits));
  };

  async function load<T>(url: string): Promise<T | null> {
    const ticket = ++latest.current;
    const res = await fetch(url).catch(() => null);
    if (ticket !== latest.current) return null;
    if (!res || !res.ok) throw new Error("load failed");
    return (await res.json()) as T;
  }

  async function chooseForm(form: 1 | 2 | 3) {
    update(withForm(values, form));
    setTopics([]);
    setStandards([]);
    setStandardLoad("idle");
    setTopicLoad("loading");
    try {
      const body = await load<{ topics: Topic[] }>(`/api/curriculum?form=${form}&lang=${lang}`);
      if (body) {
        setTopics(body.topics);
        setTopicLoad("idle");
      }
    } catch {
      setTopicLoad("error");
    }
  }

  async function chooseTopic(topicId: string) {
    update(withTopic(values, topicId));
    setStandards([]);
    if (!topicId || values.form === null) return setStandardLoad("idle");
    setStandardLoad("loading");
    try {
      const body = await load<{ standards: Standard[] }>(
        `/api/curriculum?form=${values.form}&topic=${encodeURIComponent(topicId)}&lang=${lang}`,
      );
      if (body) {
        setStandards(body.standards);
        setStandardLoad("idle");
      }
    } catch {
      setStandardLoad("error");
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return; // one request at a time: no duplicate lessons
    const found = validateForm(values, limits);
    setSubmitted(true);
    setErrors(found);
    setRequestError(null);
    if (found.length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const input = toLessonInput(values);
    setSending(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      const body = (await res.json().catch(() => null)) as
        | { lesson: Lesson; reference: string }
        | { error: { message: Bilingual; reference: string } }
        | null;
      if (res.ok && body && "lesson" in body) {
        setCurrent({ lesson: body.lesson, input, reference: body.reference });
        router.push(lang === "en" ? "/results?lang=en" : "/results");
        return; // stay in the waiting state while the next page opens
      }
      setRequestError(
        body && "error" in body
          ? { message: body.error.message[lang], reference: body.error.reference }
          : { message: dictionary(lang).create.networkError, reference: null },
      );
    } catch {
      setRequestError({ message: t.networkError, reference: null });
    }
    setSending(false);
  }

  const has = (k: FieldKey) => errors.includes(k);
  const errorText = (k: FieldKey) =>
    k === "duration"
      ? format(t.errors.duration, { min: limits.min, max: limits.max })
      : k === "materialsOther"
        ? format(t.errors.materialsOther, { max: limits.materialsMaxChars })
        : t.errors[k];
  const errorFor = (k: FieldKey) =>
    has(k) ? (
      <p id={`${FIELD_ID[k]}-error`} className="mt-1 text-sm font-medium text-red-700">
        {errorText(k)}
      </p>
    ) : null;
  const invalid = (k: FieldKey) => ({
    "aria-invalid": has(k) || undefined,
    "aria-describedby": has(k) ? `${FIELD_ID[k]}-error` : undefined,
  });

  const selectedStandard = standards.find((s) => s.id === values.learningStandardId);
  const selectedTopic = topics.find((x) => x.topicId === values.topicId);
  const anySample = topics.some((x) => x.isSample) || standards.some((x) => x.isSample);

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <p className="text-sm text-muted">{t.requiredNote}</p>

      {errors.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
        >
          <p className="font-semibold">
            {errors.length} {t.errorSummary}
          </p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {errors.map((k) => (
              <li key={k}>
                <a href={`#${FIELD_ID[k]}`} className="underline">
                  {errorText(k)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!curriculumAvailable && (
        <p className="rounded-xl border border-line bg-paper p-4 text-sm">{t.noCurriculum}</p>
      )}

      <fieldset disabled={sending} className="contents">
      {/* A · Kurikulum */}
      <section className="flex flex-col gap-5 rounded-2xl border border-line p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-brand">{t.sectionCurriculum}</h2>

        <fieldset id={FIELD_ID.form} {...invalid("form")}>
          <legend className="mb-2 font-medium">{t.form}</legend>
          <div className="flex gap-2">
            {([1, 2, 3] as const).map((f) => (
              <label key={f} className="cursor-pointer">
                <input
                  type="radio"
                  name="form"
                  value={f}
                  checked={values.form === f}
                  onChange={() => chooseForm(f)}
                  disabled={!curriculumAvailable}
                  className="peer sr-only"
                />
                <span className="flex h-11 w-14 items-center justify-center rounded-lg border border-line font-semibold peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                  {f}
                </span>
              </label>
            ))}
          </div>
          {errorFor("form")}
        </fieldset>

        <div>
          <label htmlFor={FIELD_ID.topic} className="mb-2 block font-medium">
            {t.topic}
          </label>
          <select
            id={FIELD_ID.topic}
            value={values.topicId}
            onChange={(e) => chooseTopic(e.target.value)}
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
          <label htmlFor={FIELD_ID.standard} className="mb-2 block font-medium">
            {t.standard}
          </label>
          <select
            id={FIELD_ID.standard}
            value={values.learningStandardId}
            onChange={(e) => update({ ...values, learningStandardId: e.target.value })}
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
            <div className="mt-3 rounded-lg border border-line bg-paper p-3 text-sm">
              <p className="font-mono font-semibold">{selectedStandard.learningStandardCode}</p>
              <p className="mt-1">{selectedStandard.learningStandardText}</p>
              <p className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded bg-white px-2 py-0.5 ring-1 ring-line">
                  {t.edition}: {selectedStandard.edition}
                </span>
                {selectedStandard.isSample && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                    {t.sampleLabel}
                  </span>
                )}
                {selectedStandard.isUnofficialTranslation && (
                  <span className="rounded bg-white px-2 py-0.5 ring-1 ring-line">{t.unofficialTranslation}</span>
                )}
              </p>
            </div>
          )}
          {anySample && <p className="mt-2 text-xs text-muted">{t.validatedOnly}</p>}
        </div>
      </section>

      {/* B · Kelas anda */}
      <section className="flex flex-col gap-5 rounded-2xl border border-line p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-brand">{t.sectionClass}</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={FIELD_ID.duration} className="mb-2 block font-medium">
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
                onChange={(e) => update({ ...values, durationMinutes: e.target.value })}
                className={`${inputClass} max-w-28`}
                {...invalid("duration")}
              />
              <span className="text-muted">{t.minutes}</span>
            </div>
            {errorFor("duration")}
          </div>

          <div>
            <label htmlFor={FIELD_ID.proficiency} className="mb-2 block font-medium">
              {t.proficiency}
            </label>
            <select
              id={FIELD_ID.proficiency}
              value={values.proficiency}
              onChange={(e) => update({ ...values, proficiency: e.target.value as FormValues["proficiency"] })}
              className={inputClass}
              {...invalid("proficiency")}
            >
              {PROFICIENCIES.map((p) => (
                <option key={p} value={p}>
                  {t.proficiencyOptions[p]}
                </option>
              ))}
            </select>
            {errorFor("proficiency")}
          </div>
        </div>

        <fieldset id={FIELD_ID.theme} {...invalid("theme")}>
          <legend className="mb-2 font-medium">{t.theme}</legend>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((th) => (
              <label key={th} className="cursor-pointer">
                <input
                  type="radio"
                  name="theme"
                  value={th}
                  checked={values.theme === th}
                  onChange={() => update({ ...values, theme: th })}
                  className="peer sr-only"
                />
                <span className="block rounded-full border border-line px-4 py-2 peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:font-semibold peer-checked:text-brand peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                  {t.themeOptions[th]}
                </span>
              </label>
            ))}
          </div>
          {errorFor("theme")}
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-medium">{t.materials}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {materials.map((m) => (
              <label key={m.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={values.materialsSelected.includes(m.id)}
                  onChange={(e) =>
                    update({
                      ...values,
                      materialsSelected: e.target.checked
                        ? [...values.materialsSelected, m.id]
                        : values.materialsSelected.filter((x) => x !== m.id),
                    })
                  }
                  className="h-4 w-4 accent-brand"
                />
                {m.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={FIELD_ID.materialsOther} className="mb-1 block font-medium">
            {t.materialsOther}
          </label>
          <p id={`${FIELD_ID.materialsOther}-hint`} className="mb-2 text-sm text-muted">
            {t.materialsOtherHint}
          </p>
          <textarea
            id={FIELD_ID.materialsOther}
            rows={2}
            value={values.materialsOther}
            onChange={(e) => update({ ...values, materialsOther: e.target.value })}
            className={inputClass}
            aria-invalid={has("materialsOther") || undefined}
            aria-describedby={`${FIELD_ID.materialsOther}-hint${has("materialsOther") ? ` ${FIELD_ID.materialsOther}-error` : ""}`}
          />
          <p className="mt-1 text-right text-xs text-muted" aria-live="polite">
            {values.materialsOther.length}/{limits.materialsMaxChars} {t.characters}
          </p>
          {errorFor("materialsOther")}
        </div>
      </section>

      {/* C · Bahasa pelajaran */}
      <section className="flex flex-col gap-4 rounded-2xl border border-line p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-brand">{t.sectionLanguage}</h2>
        <fieldset id={FIELD_ID.language} {...invalid("language")}>
          <legend className="sr-only">{t.language}</legend>
          <div className="flex flex-wrap gap-2">
            {(["ms", "en"] as const).map((l) => (
              <label key={l} className="cursor-pointer">
                <input
                  type="radio"
                  name="language"
                  value={l}
                  checked={values.language === l}
                  onChange={() => update({ ...values, language: l })}
                  className="peer sr-only"
                />
                <span className="block rounded-full border border-line px-4 py-2 peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:font-semibold peer-checked:text-brand peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-brand">
                  {t.languageOptions[l]}
                </span>
              </label>
            ))}
          </div>
          {errorFor("language")}
        </fieldset>
      </section>
      </fieldset>

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={!curriculumAvailable || sending}
          aria-busy={sending || undefined}
          className="w-full rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50 sm:w-fit"
        >
          {t.submit}
        </button>
        <p className="text-sm text-muted">{t.target}</p>
        {sending && (
          <div role="status" className="rounded-xl border border-line bg-brand-soft p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent"
              />
              {t.generatingTitle}
            </p>
            <p className="mt-1">
              {t.form} {values.form} · {selectedTopic?.title} · {values.durationMinutes} {t.minutes} ·{" "}
              {values.theme && t.themeOptions[values.theme]} · {t.languageOptions[values.language]}
            </p>
            <p className="mt-1 text-muted">{t.generatingHint}</p>
          </div>
        )}
        {requestError && (
          <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-semibold">{requestError.message}</p>
            {requestError.reference && (
              <p className="mt-1 font-mono">
                {t.referenceLabel}: {requestError.reference}
              </p>
            )}
            <p className="mt-1">{t.retry}: {t.submit}.</p>
          </div>
        )}
      </div>
    </form>
  );
}
