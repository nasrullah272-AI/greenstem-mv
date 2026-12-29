"use client";

import Link from "next/link";
import { COOL_SCHOOL } from "@/lib/bridge";
import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { DEMO_LESSON } from "@/lib/showcase";
import { ACTIONS, PROGRAMME } from "@/lib/teacher";
import Tagline from "../Tagline";
import { usePlan } from "../usePlan";
import { usePreparedLesson } from "../usePreparedLesson";
import HeroFilm from "./HeroFilm";

const word = "font-display font-semibold tracking-wide";
const Arrow = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
    <path d="M4 12h16M13 5l7 7-7 7" />
  </svg>
);

/** The default page: a greeting, CREATE with its two ways in, and the other three pillars. No strategy, no figures. */
export default function TeacherHome({ lang }: { lang: Lang }) {
  const t = TEACHER_TEXT[lang];
  const prepared = usePreparedLesson(lang);
  const plan = usePlan(lang);
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);
  const [create, ...support] = ACTIONS;
  const link = "inline-flex min-h-11 items-center font-semibold text-leaf underline";
  return (
    <>
      <div className="lg:grid lg:grid-cols-2" data-actions>
        <HeroFilm lang={lang} />
        <div className="px-6 py-7 lg:py-12 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] lg:pr-14">
          <h1 className="text-4xl leading-[1.08] md:text-6xl">{t.hello}</h1>
          <p className="mt-2 text-xl leading-snug md:text-2xl">{t.ask}</p>
          {plan.kind && (
            <Link href={plan.href} className="mt-5 flex min-h-14 items-center justify-between gap-4 border-l-[6px] border-teal bg-brand-soft px-5 py-2 text-ink no-underline hover:underline" data-resume>
              <span><span className="block text-sm text-muted">{PLAN_TEXT[lang].resume}</span><strong>{plan.title}</strong></span><Arrow />
            </Link>
          )}
          <section aria-labelledby="create-word" className="mt-7 border-t-4 border-teal pt-3">
            <h2 id="create-word" className={`${word} text-3xl text-leaf md:text-4xl`} data-word="create">{t.actions.create.word}</h2>
            <p className="text-lg">
              <strong>{t.actions.create.name}</strong> <span className="text-muted">· {t.actions.create.service}</span>
            </p>
            <Link href={to(create.path)} className="mt-3.5 flex min-h-[4.5rem] items-center justify-between gap-4 bg-teal px-5 py-2.5 text-white no-underline hover:bg-teal-deep" data-action="create" data-primary>
              <span>
                <span className="block text-xl font-bold leading-snug">{t.starts.curriculum.name}</span>
                <span className="block">{t.starts.curriculum.text}</span>
              </span>
              <Arrow />
            </Link>
            <Link href={to(PROGRAMME.path)} className="mt-3 flex min-h-[4.5rem] items-center justify-between gap-4 border-2 border-brand bg-white px-5 py-2.5 text-brand no-underline hover:bg-brand-soft" data-action="programme">
              <span>
                <span className="block text-lg font-bold leading-snug">{t.starts.programme.name}</span>
                <span className="block text-muted">{t.starts.programme.text}</span>
              </span>
              <Arrow />
            </Link>
          </section>
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl px-6 pb-8 pt-2 lg:pt-9">
        <ul className="grid gap-x-10 md:grid-cols-3" data-support>
          {support.map((a) => (
            <li key={a.id}>
              <Link href={to(a.path)} className="group flex h-full items-center justify-between gap-3 border-t-4 border-brand py-3.5 text-ink no-underline" data-action={a.id}>
                <span>
                  <span className={`${word} block text-2xl text-leaf lg:text-3xl`} data-word={a.id}>{t.actions[a.id].word}</span>
                  <span className="mt-0.5 block text-lg font-bold leading-snug group-hover:underline">{t.actions[a.id].name}</span>
                  <span className="block font-semibold text-muted">{t.actions[a.id].service}</span>
                </span>
                <span className="text-leaf"><Arrow /></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 border-t border-line pt-3" data-ready>
          <h2 className="font-sans text-base font-bold">{t.examples}</h2>
          <button type="button" onClick={() => void prepared.open(DEMO_LESSON)} className={link} data-home-lesson>{t.open}</button>
          <button type="button" onClick={() => void prepared.open(COOL_SCHOOL.programme)} className={`${link} text-left`} data-home-lesson-eco>{t.openEco}</button>
          <Link href={to("/project")} className={link} data-home-project>{t.openProject}</Link>
          <Link href={to("/offline")} className={link}>{t.saved}</Link>
        </div>
        {prepared.failed && <p role="alert" className="mt-2 font-semibold text-red-800">{t.unavailable}</p>}
        <p className="mt-2 text-sm text-muted" data-not-real>
          {t.notReal} {t.illustrationExpert}
        </p>
      </div>
      <div className="on-dark bg-brand px-6 py-4 text-center">
        <Tagline />
      </div>
    </>
  );
}
