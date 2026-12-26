"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useLessonState } from "@/components/LessonState";
import AiOfflineNotice from "@/components/offline/AiOfflineNotice";
import { useOffline } from "@/components/offline/useOffline";
import { checkConnection, reportAi } from "@/lib/offline/store";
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
import { friendlyError } from "@/lib/client-errors";
import type { Bilingual } from "@/lib/errors";
import { dictionary, format, type Lang } from "@/lib/i18n";
import type { GenerateSuccess } from "@/lib/generate";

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
  curriculumAvailable: boolean;
};

const FIELD_ID: Record<FieldKey, string> = {
  form: "field-form",
  topic: "field-topic",
  standard: "field-standard",
  duration: "field-duration",
  proficiency: "field-proficiency",
  theme: "field-theme",
  language: "field-language",
};

const inputClass =
  "min-h-12 w-full rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-4 py-3 text-base text-ink aria-[invalid=true]:border-red-600 disabled:bg-paper disabled:text-muted";

// Round 2: options are real radio buttons, drawn as large buttons. Keyboard: arrows move, Space selects.
const chipClass =
  "flex min-h-12 items-center justify-center rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-4 py-2.5 font-semibold text-ink peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf peer-disabled:opacity-50";
const sectionClass = "flex flex-col gap-6 rounded-lg border border-line bg-white p-6";
const sectionTitle = "flex items-center gap-3 font-display text-lg font-bold text-ink";

// Theme icons (decorative): drop, bin, bolt, leaf.
const THEME_ICON: Record<string, { path: string; tint: string; ink: string }> = {
  water: { path: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z", tint: "#ddeef8", ink: "#1c5f8a" },
  waste: { path: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", tint: "#efe7dc", ink: "#6b4a1f" },
  energy: { path: "M13 2L4 14h7l-1 8 9-12h-7z", tint: "#fdf0d2", ink: "#7a4b00" },
  biodiversity: { path: "M5 19c0-9 6-14 15-14 0 9-6 14-15 14zM5 19l7-7", tint: "#e4f0e5", ink: "#0f4d2e" },
};

function SectionLetter({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-md bg-brand text-sm text-sun">
      {children}
    </span>
  );
}

export default function LessonForm({ lang, limits, curriculumAvailable }: Props) {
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
  const offline = useOffline().connection === "offline";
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
    if (sending || offline) return; // one request at a time: no duplicate lessons; AI needs the internet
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
        | GenerateSuccess
        | { error: { message: Bilingual; reference: string } }
        | null;
      if (res.ok && body && "lesson" in body) {
        reportAi(body.origin === "mock" ? "mock" : "worked");
        setCurrent({ lesson: body.lesson, input, reference: body.reference, label: { origin: body.origin }, unsaved: true });
        router.push(lang === "en" ? "/results?lang=en" : "/results");
        return; // stay in the waiting state while the next page opens
      }
      if (res.status >= 500) reportAi("failed");
      setRequestError(friendlyError(res.status, body, lang));
    } catch {
      setRequestError({ message: t.networkError, reference: null });
      void checkConnection();
    }
    setSending(false);
  }

  const has = (k: FieldKey) => errors.includes(k);
  const errorText = (k: FieldKey) =>
    k === "duration"
      ? format(t.errors.duration, { min: limits.min, max: limits.max })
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
      {offline && <AiOfflineNotice lang={lang} />}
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
      <section className={sectionClass}>
        <h2 className={sectionTitle}>
          <SectionLetter>A</SectionLetter>
          {t.sectionCurriculum}
        </h2>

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
                  onChange={() => chooseForm(f)}
                  disabled={!curriculumAvailable}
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
          <label htmlFor={FIELD_ID.standard} className="mb-2 block font-semibold">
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
      </section>

      {/* B · Kelas anda */}
      <section className={sectionClass}>
        <h2 className={sectionTitle}>
          <SectionLetter>B</SectionLetter>
          {t.sectionClass}
        </h2>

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
                onChange={(e) => update({ ...values, durationMinutes: e.target.value })}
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
                    onChange={() => update({ ...values, proficiency: p })}
                    className="peer sr-only"
                  />
                  <span className={chipClass}>{t.proficiencyOptions[p]}</span>
                </label>
              ))}
            </div>
            {errorFor("proficiency")}
          </fieldset>
        </div>

        <fieldset id={FIELD_ID.theme} {...invalid("theme")}>
          <legend className="mb-3 font-semibold">{t.theme}</legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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
                <span className="flex flex-col items-start gap-3 rounded-lg border-[1.5px] border-line bg-white p-4 font-semibold peer-checked:border-leaf peer-checked:bg-[#f7fbf6] peer-checked:ring-4 peer-checked:ring-[#dceedc] peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-md"
                    style={{ background: THEME_ICON[th]?.tint }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={THEME_ICON[th]?.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d={THEME_ICON[th]?.path} />
                    </svg>
                  </span>
                  {t.themeOptions[th]}
                </span>
              </label>
            ))}
          </div>
          {errorFor("theme")}
        </fieldset>
      </section>

      {/* C · Bahasa pelajaran */}
      <section className={sectionClass}>
        <h2 className={sectionTitle}>
          <SectionLetter>C</SectionLetter>
          {t.sectionLanguage}
        </h2>
        <fieldset id={FIELD_ID.language} {...invalid("language")}>
          <legend className="sr-only">{t.language}</legend>
          <div className="grid grid-cols-2 gap-2.5">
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
                <span className={chipClass}>{t.languageOptions[l]}</span>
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
          disabled={!curriculumAvailable || sending || offline}
          aria-busy={sending || undefined}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-base font-bold text-white hover:bg-[#0b3a22] disabled:opacity-50 sm:w-fit"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5b83d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" />
          </svg>
          {t.submit}
        </button>
        <p className="text-sm text-muted">{t.target}</p>
        {sending && (
          // Round 2 waiting state: covers the screen so the teacher sees one calm message.
          // Honest by design: no progress ticks for checks that have not run (SPEC 6).
          <div role="status" className="on-dark fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand p-6 text-white">
            <div className="flex w-full max-w-2xl flex-col items-center gap-7 text-center">
              <div aria-hidden="true" className="relative h-36 w-36">
                <div className="anim-breathe absolute inset-0 rounded-full bg-leaf" />
                <div className="anim-spin absolute inset-3 rounded-full border-[3px] border-dashed border-sun" />
                <div className="absolute inset-9 flex items-center justify-center rounded-full bg-sun">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f4d2e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 19c0-9 6-14 15-14 0 9-6 14-15 14zM5 19l7-7" />
                  </svg>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-display text-3xl font-bold leading-tight">{t.generatingTitle}</p>
                <p className="text-[#cfe6d4]">{t.generatingHint}</p>
              </div>
              <dl className="grid w-full gap-x-6 gap-y-4 rounded-lg border border-white/15 bg-white/5 p-6 text-left sm:grid-cols-3">
                <div>
                  <dt className="text-sm text-[#a9cdb3]">{t.form}</dt>
                  <dd className="mt-1 font-semibold">{values.form}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm text-[#a9cdb3]">{t.topic}</dt>
                  <dd className="mt-1 font-semibold">{selectedTopic?.title}</dd>
                </div>
                <div>
                  <dt className="text-sm text-[#a9cdb3]">{t.duration}</dt>
                  <dd className="mt-1 font-semibold">
                    {values.durationMinutes} {t.minutes}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-[#a9cdb3]">{t.theme}</dt>
                  <dd className="mt-1 font-semibold">{values.theme && t.themeOptions[values.theme]}</dd>
                </div>
                <div>
                  <dt className="text-sm text-[#a9cdb3]">{t.language}</dt>
                  <dd className="mt-1 font-semibold">{t.languageOptions[values.language]}</dd>
                </div>
              </dl>
            </div>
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
