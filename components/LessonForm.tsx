"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import ClassFields, { CurriculumPicker } from "@/components/ClassFields";
import { chipClass, FIELD_ID, fieldHelpers } from "@/components/fields";
import { useJourney } from "@/components/JourneyState";
import { useLessonState } from "@/components/LessonState";
import AiOfflineNotice from "@/components/offline/AiOfflineNotice";
import { useOffline } from "@/components/offline/useOffline";
import ReadinessCarry from "@/components/ReadinessCarry";
import { BridgeCarry } from "@/components/teacher/PlanBridge";
import { useCurriculumLists } from "@/components/useCurriculumLists";
import { checkConnection, reportAi } from "@/lib/offline/store";
import { THEMES } from "@/lib/data-schema";
import { initialValues, toLessonInput, validateForm, type FieldKey, type FormLimits, type FormValues } from "@/lib/form";
import { friendlyError } from "@/lib/client-errors";
import type { Bilingual } from "@/lib/errors";
import { dictionary, type Lang } from "@/lib/i18n";
import type { GenerateSuccess } from "@/lib/generate";

type Props = {
  lang: Lang;
  limits: FormLimits;
  curriculumAvailable: boolean;
};

const sectionClass = "flex flex-col gap-6 rounded-lg border border-line bg-white p-6";
const sectionTitle = "flex items-center gap-3 font-sans text-lg font-bold text-ink";

// Theme icons (decorative): drop, bin, bolt, leaf.
const THEME_ICON: Record<string, { path: string; tint: string; ink: string }> = {
  water: { path: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z", tint: "#ddeef8", ink: "#1c5f8a" },
  waste: { path: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13", tint: "#efe7dc", ink: "#6b4a1f" },
  energy: { path: "M13 2L4 14h7l-1 8 9-12h-7z", tint: "#fdf0d2", ink: "#7f5a16" },
  biodiversity: { path: "M5 19c0-9 6-14 15-14 0 9-6 14-15 14zM5 19l7-7", tint: "#e4f0e5", ink: "#103e34" },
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
  const { journey, setClass } = useJourney();
  // The choices live in the shared journey, so what was answered in Classroom Readiness is already filled in.
  const values = journey.classInfo ?? initialValues(lang, limits);
  const lists = useCurriculumLists(values.form, values.topicId, lang);
  const [errors, setErrors] = useState<FieldKey[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState<{ message: string; reference: string | null } | null>(null);
  const router = useRouter();
  const { setCurrent } = useLessonState();
  const offline = useOffline().connection === "offline";
  const summaryRef = useRef<HTMLDivElement>(null);

  const update = (next: FormValues) => {
    setClass(next);
    setRequestError(null);
    if (submitted) setErrors(validateForm(next, limits));
  };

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

  const { errorText, errorFor, invalid } = fieldHelpers(lang, limits, errors);
  const selectedTopic = lists.topics.find((x) => x.topicId === values.topicId);

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      {offline && <AiOfflineNotice lang={lang} />}
      <BridgeCarry lang={lang} topicId={values.topicId} />
      <ReadinessCarry lang={lang} topicId={values.topicId} where="form" />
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

        <CurriculumPicker lang={lang} values={values} onChange={update} errors={errors} limits={limits} available={curriculumAvailable} lists={lists} />
      </section>

      {/* B · Kelas anda */}
      <section className={sectionClass}>
        <h2 className={sectionTitle}>
          <SectionLetter>B</SectionLetter>
          {t.sectionClass}
        </h2>

        <ClassFields lang={lang} values={values} onChange={update} errors={errors} limits={limits} />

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
                <span className="flex flex-col items-start gap-3 rounded-lg border-[1.5px] border-line bg-white p-4 font-semibold peer-checked:border-teal peer-checked:bg-[#f7fbf6] peer-checked:ring-4 peer-checked:ring-[#dceedc] peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf">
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
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-teal px-6 py-3 text-base font-bold text-white hover:bg-brand-deep disabled:opacity-50 sm:w-fit"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e3c384" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
                <div className="anim-breathe absolute inset-0 rounded-full bg-teal" />
                <div className="anim-spin absolute inset-3 rounded-full border-[3px] border-dashed border-sun" />
                <div className="absolute inset-9 flex items-center justify-center rounded-full bg-sun">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#103e34" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 19c0-9 6-14 15-14 0 9-6 14-15 14zM5 19l7-7" />
                  </svg>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-display text-3xl font-bold leading-tight">{t.generatingTitle}</p>
                <p className="text-[#c9d8d3]">{t.generatingHint}</p>
              </div>
              <dl className="grid w-full gap-x-6 gap-y-4 rounded-lg border border-white/15 bg-white/5 p-6 text-left sm:grid-cols-3">
                <div>
                  <dt className="text-sm text-edge">{t.form}</dt>
                  <dd className="mt-1 font-semibold">{values.form}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm text-edge">{t.topic}</dt>
                  <dd className="mt-1 font-semibold">{selectedTopic?.title}</dd>
                </div>
                <div>
                  <dt className="text-sm text-edge">{t.duration}</dt>
                  <dd className="mt-1 font-semibold">
                    {values.durationMinutes} {t.minutes}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-edge">{t.theme}</dt>
                  <dd className="mt-1 font-semibold">{values.theme && t.themeOptions[values.theme]}</dd>
                </div>
                <div>
                  <dt className="text-sm text-edge">{t.language}</dt>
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
