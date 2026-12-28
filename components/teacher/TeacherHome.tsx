"use client";

import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { IDENTITY } from "@/lib/identity";
import { srcOf } from "@/lib/scenes";
import { DEMO_LESSON } from "@/lib/showcase";
import { ACTIONS } from "@/lib/teacher";
import { Frame32 } from "../Photo";
import { usePreparedLesson } from "../usePreparedLesson";

/** The default page: what a teacher can do today. No strategy, no stages, no figures. */
export default function TeacherHome({ lang }: { lang: Lang }) {
  const t = TEACHER_TEXT[lang];
  const prepared = usePreparedLesson(lang);
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);
  return (
    <>
      <section className="on-dark bg-brand text-white lg:grid lg:min-h-[26rem] lg:grid-cols-[5fr_7fr]">
        <div className="flex flex-col justify-center gap-5 px-6 py-12 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] lg:pr-10">
          <h1 className="text-4xl leading-[1.08] md:text-5xl">{t.headline}</h1>
          <p className="max-w-md text-lg leading-relaxed text-[#e4ece9]">{t.intro}</p>
          <p className="text-lg font-bold text-sun">{IDENTITY.tagline}</p>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden lg:aspect-auto">
          <Image src={srcOf("hero")} alt={t.scenes.hero.alt} fill priority sizes="(min-width: 64rem) 60vw, 100vw" className="film-0 object-cover object-[80%_center]" />
        </div>
      </section>
      <div className="mx-auto w-full max-w-6xl px-6 pb-12 pt-8">
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4" data-actions>
          {ACTIONS.map(({ id, path, scene }) => {
            const w = t.actions[id];
            return (
              <li key={id}>
                <Link href={to(path)} className="group flex h-full flex-col border-t-4 border-teal text-ink no-underline" data-action={id}>
                  <span className="relative block aspect-[3/2] overflow-hidden bg-brand">
                    <Image src={srcOf(scene)} alt="" fill sizes="(min-width: 64rem) 17rem, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </span>
                  <span className="mt-3 text-sm font-bold text-leaf">{w.word}</span>
                  <span className="text-xl font-bold leading-snug group-hover:underline">{w.name}</span>
                  <span className="mt-1 text-muted">{w.text}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <section aria-labelledby="ready-title" className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 bg-paper px-6 py-5" data-ready>
          <div className="min-w-64 flex-1">
            <h2 id="ready-title" className="font-sans text-xl font-bold">
              {t.ready}
            </h2>
            <p className="mt-0.5 text-muted">
              {t.readyText} <strong className="text-ink">{t.prepared}.</strong>
            </p>
            {prepared.failed && <p role="alert" className="mt-2 font-semibold text-red-800">{t.unavailable}</p>}
          </div>
          <Link href={to("/project")} className="inline-flex min-h-12 items-center bg-teal px-6 text-lg font-bold text-white no-underline hover:bg-teal-deep" data-home-project>
            {t.openProject}
          </Link>
          <button type="button" onClick={() => void prepared.open(DEMO_LESSON)} className="min-h-12 border border-brand px-5 text-lg font-bold text-brand hover:bg-brand-soft" data-home-lesson>
            {t.open}
          </button>
          <Link href={to("/offline")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
            {t.saved}
          </Link>
        </section>
        <section aria-labelledby="devices-title" className="mt-10 grid items-center gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr]" data-devices>
          <div className="sm:col-span-2 lg:col-span-1">
            <h2 id="devices-title" className="text-2xl">
              {t.devices}
            </h2>
            <p className="mt-2 text-muted">{t.devicesText}</p>
          </div>
          <Frame32 lang={lang} id="create-1" sizes="(min-width: 64rem) 22rem, 100vw" />
          <Frame32 lang={lang} id="create-1-laptop" sizes="(min-width: 64rem) 22rem, 100vw" />
        </section>
        <p className="mt-6 text-sm text-muted">{t.illustrationExpert}</p>
      </div>
    </>
  );
}
