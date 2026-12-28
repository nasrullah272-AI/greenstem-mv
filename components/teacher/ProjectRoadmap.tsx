"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { COOL_SCHOOL_JOURNEY } from "@/lib/journey";
import { OPEN_PATH, READY_WEEK, WEEKS, type OpenId, type WeekId } from "@/lib/project";
import { DEMO_LESSON } from "@/lib/showcase";
import { useJourney } from "../JourneyState";
import Photo from "../Photo";
import { usePreparedLesson } from "../usePreparedLesson";

const list = "mt-1 list-disc space-y-1 pl-5";

/** The flagship project: one week at a time, with the guidance that week needs and nothing more. */
export default function ProjectRoadmap({ lang }: { lang: Lang }) {
  const t = PROJECT_TEXT[lang];
  const { cycle } = STRATEGY_TEXT[lang];
  const [at, setAt] = useState<WeekId>("discover");
  const { journey, start } = useJourney();
  const prepared = usePreparedLesson(lang);
  const router = useRouter();
  const n = WEEKS.findIndex((w) => w.id === at);
  const week = WEEKS[n]!;
  const w = t.weeks[at];
  const open = (id: OpenId) => {
    if (id === "lesson") return void prepared.open(DEMO_LESSON);
    // A teacher's own class is never replaced.
    if (!journey.classInfo) start(COOL_SCHOOL_JOURNEY);
    router.push(lang === "en" ? `${OPEN_PATH[id]}?lang=en` : OPEN_PATH[id]);
  };
  return (
    <div data-project>
      <h1 className="mt-1 text-4xl">{t.title}</h1>
      <div className="on-dark mt-4 bg-brand px-6 py-5 text-white">
        <p className="font-bold text-sun">{t.questionTitle}</p>
        <p className="mt-1 max-w-4xl font-display text-2xl font-semibold leading-snug">{t.question}</p>
      </div>
      <h2 className="mt-8 font-sans text-xl font-bold">{t.weeksTitle}</h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" data-weeks>
        {WEEKS.map((x, i) => (
          <li key={x.id}>
            <button type="button" aria-pressed={x.id === at} onClick={() => setAt(x.id)} className={`flex h-full w-full flex-col border-t-[6px] px-4 py-3 text-left ${x.id === at ? "border-teal bg-white" : "border-edge hover:border-teal"}`} data-week={x.id}>
              <span className="text-sm font-bold text-leaf">
                {format(t.week, { n: i + 1 })} · {format(t.minutes, { n: x.minutes })}
              </span>
              <span className="text-xl font-bold">{t.weeks[x.id].name}</span>
              <span className="text-muted">{t.weeks[x.id].line}</span>
              <span className={`mt-1 text-sm font-semibold ${x.kit === "here" ? "text-ink" : "text-muted"}`} data-kit-week={x.kit}>{x.kit === "here" ? "■" : "□"} {t.kit[x.kit]}</span>
              <span className={`mt-auto pt-2 text-sm font-semibold ${x.id === READY_WEEK ? "text-leaf" : "text-ochre"}`}>{x.id === READY_WEEK ? t.isReady : t.isPart}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-muted" data-kit-note>{t.kitNote}</p>
      <section aria-label={`${format(t.week, { n: n + 1 })}: ${w.name}`} aria-live="polite" className="mt-3 bg-white p-6" data-week-detail={at}>
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h3 className="text-lg font-bold">{t.guide}</h3>
            <ol className="mt-1 list-decimal space-y-1 pl-5 text-lg">
              {w.guide.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="text-lg font-bold">{t.ready}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {week.open.map((id, i) => (
                <button key={id} type="button" onClick={() => open(id)} className={`min-h-12 px-5 font-bold ${i === 0 ? "bg-teal text-white hover:bg-teal-deep" : "border border-brand text-brand hover:bg-brand-soft"}`} data-open={id}>
                  {t.open[id]}
                </button>
              ))}
            </div>
            {prepared.failed && <p role="alert" className="mt-2 font-semibold text-red-800">{t.unavailable}</p>}
          </div>
        </div>
        {at === "communicate" && (
          <div className="mt-5 border-t border-line pt-4" data-answers>
            <h3 className="text-lg font-bold">{cycle.title}</h3>
            <p>{cycle.text}</p>
            <dl className="mt-2 grid gap-x-8 gap-y-2 sm:grid-cols-3">{cycle.answers.map(([k, v]) => <div key={k} className="border-t-4 border-teal pt-1.5"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>
            <p className="mt-2 text-sm text-muted">{cycle.note}</p>
          </div>
        )}
        <details key={at} className="mt-5 border-t border-line pt-1" data-more>
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.moreWeek}</summary>
          <div className="grid gap-x-10 gap-y-6 pt-2 lg:grid-cols-[1.25fr_1fr]">
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-lg font-bold">{t.students}</h3>
                <ul className={list}>
                  {w.students.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <div data-ready-list>
                <h3 className="text-lg font-bold">{t.materials}</h3>
                <ul className={list}>{w.ready.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
              <p>
                <strong className="block text-lg">{t.choice}</strong>
                {w.choice}
              </p>
              <Photo key={week.scene} lang={lang} id={week.scene} sizes="(min-width: 64rem) 36rem, 100vw" className="max-w-xl" />
            </div>
            <div className="flex flex-col gap-5">
              {w.proposed.length > 0 && (
                <div className="border-l-[6px] border-gold bg-sun-soft px-4 py-3 text-sun-ink" data-proposed>
                  <h3 className="font-bold">{t.proposed}</h3>
                  <p>{w.proposed.join(" · ")}</p>
                </div>
              )}
              <dl className="grid gap-3">
                {([[t.equipment, w.equipment], [t.connect, w.connect], [t.evidence, w.evidence]] as const).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-bold">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </details>
      </section>
      <details className="mt-4 border-t border-line pt-1" data-more data-about>
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.aboutTitle}</summary>
      <dl className="mb-4 grid grid-cols-2 gap-x-6 gap-y-3 lg:grid-cols-4" data-project-facts>
        {t.facts.map((f) => (
          <div key={f.label}>
            <dt className="text-sm text-muted">{f.label}</dt>
            <dd className="border-b-2 border-ink pb-1 font-bold">{f.value}</dd>
          </div>
        ))}
      </dl>
        <p className="font-semibold">{t.approach}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted">
          <li>{t.example}</li>
          {t.about.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
