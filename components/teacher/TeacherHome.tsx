"use client";

import Image from "next/image";
import Link from "next/link";
import { COOL_SCHOOL } from "@/lib/bridge";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { srcOf, type SceneId } from "@/lib/scenes";
import { DEMO_LESSON } from "@/lib/showcase";
import { ACTIONS, PROGRAMME } from "@/lib/teacher";
import Tagline from "../Tagline";
import { usePreparedLesson } from "../usePreparedLesson";

type Item = { id: string; path: string; scene: SceneId; word: string; name: string; text: string };

/** The default page: a greeting, one question and five things a teacher can do. No strategy, no stages, no figures. */
export default function TeacherHome({ lang }: { lang: Lang }) {
  const t = TEACHER_TEXT[lang];
  const prepared = usePreparedLesson(lang);
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);
  const [create, ...support] = ACTIONS.map((a): Item => ({ ...a, ...t.actions[a.id] }));
  // Two ways into the same pillar: from a topic, or from what the school already does.
  const start: Item[] = [create!, { id: "programme", ...PROGRAMME, word: create!.word, ...t.programme }];
  return (
    <>
      <section className="on-dark bg-brand text-white md:grid md:grid-cols-[1fr_1fr]">
        <div className="flex flex-col justify-center px-6 py-8 md:py-14 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
          <h1 className="text-4xl leading-[1.08] md:text-6xl">{t.hello}</h1>
          <p className="mt-3 text-xl leading-snug md:text-2xl">{t.ask}</p>
          <p className="mt-3 text-[#e4ece9] md:text-lg">{t.together}</p>
        </div>
        <div className="relative hidden min-h-72 overflow-hidden md:block">
          <Image src={srcOf("hero")} alt={t.scenes.hero.alt} fill priority sizes="(min-width: 48rem) 50vw, 1px" className="object-cover object-[60%_center]" />
        </div>
      </section>
      <div className="mx-auto w-full max-w-6xl px-6 pb-12 pt-7" data-actions>
        <h2 className="font-sans text-xl font-bold">{t.startWith}</h2>
        <ul className="mt-3 grid gap-4 md:grid-cols-2 md:gap-6">
          {start.map((x) => (
            <li key={x.id}>
              <Link href={to(x.path)} className="group grid h-full grid-cols-[6.5rem_minmax(0,1fr)] bg-paper text-ink no-underline hover:bg-brand-soft lg:grid-cols-[13rem_minmax(0,1fr)]" data-action={x.id}>
                <span className="relative block min-h-32 overflow-hidden bg-brand md:min-h-40">
                  <Image src={srcOf(x.scene)} alt="" fill sizes="(min-width: 48rem) 13rem, 7rem" className="object-cover" />
                </span>
                <span className="flex flex-col justify-center px-4 py-4 lg:px-6">
                  <span className="text-sm font-bold text-leaf">{x.word}</span>
                  <span className="text-xl font-bold leading-tight group-hover:underline lg:text-2xl">{x.name}</span>
                  <span className="mt-1.5 text-muted">{x.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <h2 className="mt-9 font-sans text-xl font-bold">{t.support}</h2>
        <ul className="mt-2 grid md:grid-cols-3 md:gap-x-6" data-support>
          {support.map((x) => (
            <li key={x.id} className="border-t border-line">
              <Link href={to(x.path)} className="group flex h-full flex-col justify-center py-4 text-ink no-underline" data-action={x.id}>
                <span className="text-sm font-bold text-leaf">{x.word}</span>
                <span className="text-lg font-bold leading-snug group-hover:underline">{x.name}</span>
                <span className="mt-0.5 text-muted">{x.text}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="border-t border-line pt-3 text-sm text-muted" data-not-real>{t.notReal}</p>
        <section aria-labelledby="ready-title" className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3" data-ready>
          <div className="min-w-64 flex-1">
            <h2 id="ready-title" className="font-sans text-xl font-bold">
              {t.ready}
            </h2>
            <p className="mt-0.5 text-muted">
              {t.readyText} {t.prepared}.
            </p>
            {prepared.failed && <p role="alert" className="mt-2 font-semibold text-red-800">{t.unavailable}</p>}
          </div>
          <button type="button" onClick={() => void prepared.open(DEMO_LESSON)} className="min-h-12 bg-teal px-6 text-lg font-bold text-white hover:bg-teal-deep" data-home-lesson>
            {t.open}
          </button>
          <button type="button" onClick={() => void prepared.open(COOL_SCHOOL.programme)} className="min-h-12 border border-brand px-5 text-lg font-bold text-brand hover:bg-brand-soft" data-home-lesson-eco>
            {t.openEco}
          </button>
          <Link href={to("/project")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-home-project>
            {t.openProject}
          </Link>
          <Link href={to("/offline")} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
            {t.saved}
          </Link>
        </section>
        <p className="mt-8 text-sm text-muted">
          {t.devices} {t.illustrationExpert}
        </p>
      </div>
      <div className="on-dark bg-brand px-6 py-4 text-center">
        <Tagline />
      </div>
    </>
  );
}
