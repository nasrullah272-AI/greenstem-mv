"use client";

import Link from "next/link";
import { useJourney } from "@/components/JourneyState";
import { Badge, Card } from "@/components/results/ui";
import { initialValues, type FormLimits } from "@/lib/form";
import { dictionary, format, type Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { SPECIALIST_TEXT } from "@/lib/i18n/specialist";
import { COOL_SCHOOL_JOURNEY, EMPTY_JOURNEY, SHORTAGE_JOURNEY, type Journey } from "@/lib/journey";
import { INSTRUMENTS } from "@/lib/specialist";
import { OwnedQuestion } from "./SpecialistKit";
import GapList from "./GapList";
import { assess, JUSTIFICATIONS, lessonPathway, missingAnswers, QUESTIONS, RECOMMENDATION_IDS, topicRule, type Answers, type Justification, type QuestionId, type Recommendation, type RecommendationId } from "@/lib/readiness";
import ClassFields, { CurriculumPicker } from "./ClassFields";
import { chipClass, inputClass } from "./fields";
import { useCurriculumLists } from "./useCurriculumLists";
import { usePreparedLesson } from "./usePreparedLesson";

const section = "flex flex-col gap-6 rounded-lg border border-line bg-white p-6";
const primary = "inline-flex min-h-12 items-center rounded-lg bg-brand px-5 py-2.5 font-bold text-white hover:bg-[#0b3a22]";
const secondary = "inline-flex min-h-12 items-center rounded-lg border-[1.5px] border-brand bg-white px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft";

/** Classroom Readiness: the class questions, what the class really has, then recommendations as soon as all is answered. */
export default function ReadinessForm({ lang, limits, curriculumAvailable }: { lang: Lang; limits: FormLimits; curriculumAvailable: boolean }) {
  const t = JOURNEY_TEXT[lang];
  const create = dictionary(lang).create;
  const { journey, setClass, setAnswers, setOverrides, setMobilise, start } = useJourney();
  const prepared = usePreparedLesson(lang);
  const values = journey.classInfo ?? initialValues(lang, limits);
  const lists = useCurriculumLists(values.form, values.topicId, lang);
  const { answers, overrides } = journey;
  const topic = topicRule(values.topicId);
  const asked = answers.investigations ?? [];
  const missing = missingAnswers(values, answers);
  const result = assess(values, answers, overrides, journey.justification);
  const badTime = values.durationMinutes !== "" && !(Number(values.durationMinutes) >= limits.min && Number(values.durationMinutes) <= limits.max);
  const loadExample = (which: Journey) => {
    start(which);
    // The recommendations are far down the page: bring them into view once they are drawn.
    setTimeout(() => document.getElementById("result-title")?.scrollIntoView({ block: "start" }), 50);
  };
  const answer = (next: Answers) => setAnswers({ ...answers, ...next });
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);

  const choice = (id: QuestionId) => {
    const q = t.questions[id];
    return (
      <fieldset key={id} data-question={id}>
        <legend className="mb-2 font-semibold">{id === "basics" && topic ? t.basicsCounted : q.label}</legend>
        {q.hint && <p className="mb-2 text-sm text-muted">{q.hint}</p>}
        <div className="flex flex-wrap gap-2">
          {QUESTIONS[id].map((o) => (
            <label key={o} className="cursor-pointer">
              <input type="radio" name={`readiness-${id}`} value={o} checked={answers[id] === o} onChange={() => answer({ [id]: o })} className="peer sr-only" />
              <span className={chipClass}>{q.options[o]}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  };
  const number = (id: "students" | "thermometers" | "boxes") => (
    <div key={id}>
      <label htmlFor={`readiness-${id}`} className="mb-1 block font-semibold">
        {t.numbers[id].label}
      </label>
      <p id={`readiness-${id}-hint`} className="mb-2 text-sm text-muted">
        {t.numbers[id].hint}
      </p>
      <input
        id={`readiness-${id}`}
        type="number"
        inputMode="numeric"
        min={id === "students" ? 1 : 0}
        max={id === "students" ? 60 : 200}
        value={answers[id] ?? ""}
        aria-describedby={`readiness-${id}-hint`}
        onChange={(e) => answer({ [id]: e.target.value === "" ? undefined : Number(e.target.value) })}
        className={`${inputClass} max-w-32`}
      />
    </div>
  );

  return (
    <div className="mt-6 flex flex-col gap-6">
      <p role="note" className="rounded-lg border border-[#f1d79a] bg-sun-soft p-4 text-sm text-sun-ink">
        <strong>{t.draftTitle}</strong> {t.draft}
      </p>

      {curriculumAvailable ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" data-example onClick={() => loadExample(COOL_SCHOOL_JOURNEY)} className={secondary}>
            {t.exampleButton}
          </button>
          <button type="button" data-example-shortage onClick={() => loadExample(SHORTAGE_JOURNEY)} className="min-h-12 px-2 font-semibold text-leaf underline">
            {SPECIALIST_TEXT[lang].shortage.button}
          </button>
          {(journey.example || journey.classInfo !== null || Object.keys(answers).length > 0) && (
            <button type="button" data-clear onClick={() => start(EMPTY_JOURNEY)} className="min-h-12 px-2 font-semibold text-leaf underline">
              {t.clear}
            </button>
          )}
          <p className="text-sm text-muted">
            {t.exampleNote} {SPECIALIST_TEXT[lang].shortage.note}
          </p>
        </div>
      ) : (
        <p className="rounded-xl border border-line bg-paper p-4 text-sm">{create.noCurriculum}</p>
      )}
      {journey.example && (
        <p role="status" className="font-semibold text-[#7a4b00]">
          {t.exampleOn}
        </p>
      )}

      <section className={section}>
        <div>
          <h2 className="font-display text-xl font-bold">{t.classTitle}</h2>
          <p className="text-sm text-muted">{t.classNote}</p>
        </div>
        <CurriculumPicker lang={lang} values={values} onChange={setClass} errors={[]} limits={limits} available={curriculumAvailable} lists={lists} />
        <ClassFields lang={lang} values={values} onChange={setClass} errors={badTime ? ["duration"] : []} limits={limits} />
      </section>

      <section className={section}>
        <div>
          <h2 className="font-display text-xl font-bold">{t.realityTitle}</h2>
          <p className="text-sm text-muted">{t.privacy}</p>
        </div>
        {choice("pathway")}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {number("students")}
          {topic && number("thermometers")}
          {topic && number("boxes")}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {choice("basics")}
          {(["sensors", "preparation", "when", "internet", "experience", "helper", "needs"] as const).map(choice)}
        </div>
        {topic && (
          <fieldset data-investigations>
            <legend className="mb-1 font-semibold">{t.investigations.label}</legend>
            <p className="mb-2 text-sm text-muted">{t.investigations.hint}</p>
            {INSTRUMENTS.map((i) => (
              <label key={i} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="checkbox" checked={asked.includes(i)} onChange={() => answer({ investigations: INSTRUMENTS.filter((x) => (x === i ? !asked.includes(x) : asked.includes(x))) })} className="h-5 w-5 shrink-0 accent-brand" />
                <span>
                  {SPECIALIST_TEXT[lang].kit.instruments[i].question} <span className="text-sm text-muted">({SPECIALIST_TEXT[lang].kit.instruments[i].name})</span>
                </span>
              </label>
            ))}
            {asked.some((i) => i !== "sensors") && (
              <div className="mt-4 rounded-lg border border-line p-4">
                <p className="mb-2 font-semibold">{t.instruments}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {asked.filter((i) => i !== "sensors").map((i) => (
                    <OwnedQuestion key={i} lang={lang} item={i} />
                  ))}
                </div>
              </div>
            )}
          </fieldset>
        )}
      </section>

      <section aria-labelledby="result-title" aria-live="polite" className="flex flex-col gap-4">
        <h2 id="result-title" className="font-display text-2xl font-bold">
          {t.resultTitle}
        </h2>
        {!result && (
          <div className="rounded-lg border border-line bg-white p-5" data-missing>
            <p className="font-semibold">{t.missingTitle}</p>
            <p className="mt-1 text-sm text-muted">{missing.map((m) => t.missing[m]).join(" · ")}</p>
          </div>
        )}
        {result && (
          <>
            <p className="text-muted">{t.resultIntro}</p>
            <ul className="grid gap-4 md:grid-cols-2" data-recommendations>
              {RECOMMENDATION_IDS.map((id) => (
                <RecommendationCard
                  key={id}
                  lang={lang}
                  r={result.recommendations[id]}
                  onChoose={(option) => {
                    const next = { ...overrides } as Record<RecommendationId, string | undefined>;
                    next[id] = option === result.recommendations[id].recommended ? undefined : option;
                    setOverrides(next as typeof overrides);
                    // A reason belongs to one choice of source. A new choice needs its own.
                    if (id === "source") setMobilise({ justification: null });
                  }}
                  justification={result.justification}
                  onJustify={(justification) => setMobilise({ justification, step: 0 })}
                />
              ))}
            </ul>

            <div className="grid gap-4 md:grid-cols-2">
              <Card title={t.gaps.title}>
                <GapList lang={lang} gaps={result.gaps} />
                {!result.arrangement && <p className="mt-3 text-sm text-muted">{t.gaps.notCounted}</p>}
              </Card>
              {result.arrangement && (
                <Card title={t.countTitle}>
                  <p className="text-sm">{format(t.countText, { groups: result.arrangement.groups, size: result.arrangement.size, controls: result.arrangement.controls })}</p>
                  <table className="mt-3 w-full border-collapse text-sm" data-count>
                    <thead>
                      <tr className="text-left">
                        {t.countHead.map((h) => (
                          <th key={h} scope="col" className="border-b border-line p-2">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(["thermometers", "boxes"] as const).map((k) => {
                        const g = result.arrangement![k];
                        return (
                          <tr key={k} data-item={k}>
                            <th scope="row" className="border-b border-line p-2 text-left font-normal">
                              {t.countItems[k]}
                            </th>
                            <td className="border-b border-line p-2">{g.have}</td>
                            <td className="border-b border-line p-2">{g.need}</td>
                            <td className={`border-b border-line p-2 ${g.short ? "font-bold text-red-800" : ""}`}>{g.short}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {result.arrangement.thermometers.short === 0 && result.arrangement.ideal > result.arrangement.thermometers.have && lessonPathway(result.recommendations.pathway.chosen) !== "explore" && (
                    <p className="mt-3 rounded-lg bg-brand-soft p-3 text-sm" data-avoided>
                      {format(t.avoided, { ideal: result.arrangement.ideal, avoided: result.arrangement.ideal - result.arrangement.thermometers.have })}
                    </p>
                  )}
                </Card>
              )}
              {result.arrangement && result.recommendations.grouping.chosen === "shared" && (
                <Card title={t.shared.title}>
                  <ul className="flex list-disc flex-col gap-1 pl-5 text-sm" data-shared>
                    {t.shared.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <p className="mt-3 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">{t.shared.keepOwn}</p>
                </Card>
              )}
              <Card title={t.ladderTitle}>
                <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
                  {t.ladder.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
                <p className="mt-3 text-sm text-muted">{t.services}</p>
              </Card>
              <Card title={t.judgeTitle}>
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                  {t.judge.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </Card>
            </div>

            <div className="flex flex-wrap gap-3" data-next>
              {topic && lessonPathway(result.recommendations.pathway.chosen) !== "explore" && (
                <button type="button" onClick={() => void prepared.open(topic.lessonId)} className={primary}>
                  {t.next.openLesson}
                </button>
              )}
              <Link href={to("/create")} className={secondary}>
                {t.next.form}
              </Link>
              <Link href={to("/kit")} className={secondary}>
                {t.next.mobilise}
              </Link>
            </div>
            {prepared.failed && (
              <p role="alert" className="rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">
                {t.next.unavailable}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function RecommendationCard({ lang, r, onChoose, justification, onJustify }: { lang: Lang; r: Recommendation; onChoose: (option: string) => void; justification: Justification | null; onJustify: (j: Justification) => void }) {
  const t = JOURNEY_TEXT[lang];
  const w = t.recommendations[r.id];
  const wantsReason = r.id === "source" && (r.pending !== undefined || justification !== null);
  const picked = r.pending ?? r.chosen;
  return (
    <li className="rounded-lg border border-line bg-white p-5" data-recommendation={r.id} data-chosen={r.chosen}>
      <h3 className="text-sm font-semibold text-muted">{w.title}</h3>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-lg font-bold">
        {w.options[r.chosen]}
        {r.overridden && <Badge tone="sample">{t.yourChoice}</Badge>}
      </p>
      {r.overridden && (
        <p className="mt-1 text-sm">
          {t.recommended}: <strong>{w.options[r.recommended]}</strong>
        </p>
      )}
      <ul className="mt-2 flex flex-col gap-1 text-sm">
        {r.reasons.map((x) => (
          <li key={x.key}>{format(w.reasons[x.key]!, x.values ?? {})}</li>
        ))}
      </ul>
      {r.warnings.length > 0 && (
        <div className="mt-3 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink" data-warning>
          <p className="font-bold">{t.warningTitle}</p>
          {r.warnings.map((x) => (
            <p key={x.key}>{format(w.warnings![x.key]!, x.values ?? {})}</p>
          ))}
        </div>
      )}
      {wantsReason && (
        <fieldset className="mt-3 rounded-lg border-[1.5px] border-[#f1d79a] p-3 text-sm" data-justify>
          <legend className="px-1 font-bold">{t.justify.title}</legend>
          {r.pending && <p role="status" className="mb-2">{format(t.justify.pending, { choice: w.options[r.pending]! })}</p>}
          {JUSTIFICATIONS.map((j) => (
            <label key={j} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input type="radio" name="justification" value={j} checked={justification === j} onChange={() => onJustify(j)} className="h-4 w-4 accent-brand" />
              {t.justify.options[j]}
            </label>
          ))}
        </fieldset>
      )}
      <details className="mt-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-leaf underline">{t.change}</summary>
        <fieldset>
          <legend className="mb-2 text-muted">{w.whatChanges}</legend>
          <div className="flex flex-col gap-1">
            {r.options.map((o) => (
              <label key={o} className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="radio" name={`override-${r.id}`} value={o} checked={picked === o} onChange={() => onChoose(o)} className="h-4 w-4 accent-brand" />
                {w.options[o]}
                {o === r.recommended && <span className="text-muted">({t.recommended.toLowerCase()})</span>}
              </label>
            ))}
          </div>
        </fieldset>
      </details>
    </li>
  );
}
