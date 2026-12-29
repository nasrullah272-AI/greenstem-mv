"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { NO_PICKS } from "@/lib/adapt";
import { ACTIVITY_MAX, CONTEXTS, contextOf, contextsFor, formOf, newBridge, planReady, preparedFor, PROGRAMMES, RESOURCES, usesOf, type Bridge, type ProgrammeId, type TopicId } from "@/lib/bridge";
import { initialValues, type FormLimits } from "@/lib/form";
import { format, type Lang } from "@/lib/i18n";
import { BRIDGE_TEXT } from "@/lib/i18n/bridge";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import type { SceneId } from "@/lib/scenes";
import { chipClass, inputClass } from "../fields";
import { PROJECT_KEY, useLessonState } from "../LessonState";
import { Frame32 } from "../Photo";
import { useJourney } from "../JourneyState";
import { useCurriculumLists } from "../useCurriculumLists";
import { usePreparedLesson } from "../usePreparedLesson";

const TOPICS = [...new Set(CONTEXTS.flatMap((c) => c.topics))].sort() as TopicId[];
const h2 = "font-sans text-xl font-bold";

function Choice({ name, on, onPick, children, type = "radio", ...rest }: { name: string; on: boolean; onPick: () => void; children: ReactNode; type?: "radio" | "checkbox"; [data: `data-${string}`]: string }) {
  return (
    <label className="cursor-pointer" {...rest}>
      <input type={type} name={name} checked={on} onChange={onPick} className="peer sr-only" />
      <span className={chipClass}>{children}</span>
    </label>
  );
}

/**
 * One planner, two starting points (SPEC 18.24): a curriculum topic, or a programme the school already
 * runs. The next question appears once the last one is answered. Both ways end at the same plan and
 * open the same lesson form, prepared lesson or project page.
 */
export default function PlanBridge({ lang, limits, start }: { lang: Lang; limits: FormLimits; start: Bridge["start"] }) {
  const t = BRIDGE_TEXT[lang];
  const { bridge, setBridge } = useJourney();
  const b = bridge?.start === start ? bridge : newBridge(start);
  const set = (value: Partial<Bridge>) => setBridge({ ...b, ...value });
  const { topics, topicLoad } = useCurriculumLists(b.form, "", lang);
  const context = contextOf(b.context);
  const byTopic = start === "curriculum";

  const levelAndTopic = (
    <>
      <fieldset className="min-w-0">
        <legend className="mb-2 font-bold">{t.level}</legend>
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((f) => (
            <Choice key={f} name="level" on={b.form === f} onPick={() => set({ form: f, topicId: null, ...(byTopic ? { context: null, has: null } : {}) })} data-level={`${f}`}>
              {format(t.form, { n: f })}
            </Choice>
          ))}
        </div>
      </fieldset>
      {b.form && (
        <fieldset className="mt-4 min-w-0">
          <legend className="mb-2 font-bold">{t.topic}</legend>
          <div className="flex flex-wrap gap-2">
            {topics.map((x) => (
              <Choice key={x.topicId} name="topic" on={b.topicId === x.topicId} onPick={() => set({ topicId: x.topicId, ...(byTopic ? { context: contextsFor(x.topicId)[0]?.id ?? null, has: "no" as const } : {}) })} data-topic={x.topicId}>
                {x.title}
              </Choice>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{topicLoad === "error" ? t.loading : t.sample}</p>
        </fieldset>
      )}
    </>
  );

  return (
    <div className="flex max-w-4xl flex-col gap-8" data-bridge={start}>
      <div>
        <h1 className="text-4xl">{t.titles[start]}</h1>
        <p className="mt-2 text-lg text-muted">{t.intros[start]}</p>
      </div>

      {byTopic ? (
        <section>
          <p className="mb-4">
            <span className="font-bold">{t.subject}:</span> <span className="ml-1 bg-brand px-3 py-1 font-bold text-white">{t.science}</span>
          </p>
          {levelAndTopic}
        </section>
      ) : (
        <fieldset className="min-w-0">
          <legend className={`${h2} mb-3`}>{t.themeTitle}</legend>
          <div className="flex flex-wrap gap-2">
            {CONTEXTS.map((c) => (
              <Choice key={c.id} name="context" on={b.context === c.id} onPick={() => set({ context: c.id, topicId: null, form: null })} data-context={c.id}>
                {t.contexts[c.id].name}
              </Choice>
            ))}
            <Choice name="context" on={b.context === "other"} onPick={() => set({ context: "other", topicId: null, form: null })} data-context="other">
              {t.otherTheme}
            </Choice>
          </div>
        </fieldset>
      )}

      {byTopic && b.topicId && contextsFor(b.topicId).length > 1 && (
        <fieldset className="min-w-0" data-contexts>
          <legend className={`${h2} mb-3`}>{t.contextTitle} <span className="ml-1 font-sans text-xs font-bold text-ochre">{t.suggested}</span></legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {contextsFor(b.topicId).map((c) => (
              <label key={c.id} className="cursor-pointer" data-context={c.id}>
                <input type="radio" name="context" checked={b.context === c.id} onChange={() => set({ context: c.id })} className="peer sr-only" />
                <span className="block h-full border-l-[6px] border-edge bg-white px-4 py-3 peer-checked:border-teal peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-leaf">
                  <span className="block text-lg font-bold">{t.contexts[c.id].name}</span>
                  <span className="block text-muted">{t.contexts[c.id].links[b.topicId as TopicId]}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{t.suggestedNote}</p>
        </fieldset>
      )}

      {b.has === "yes" && b.context && (
        <section aria-labelledby="programme-title" className="bg-white p-5" data-programme-info>
          <h2 id="programme-title" className={h2}>
            {t.programmeTitle} <span className="text-base font-normal text-muted">({t.optional})</span>
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="programme-name" className="mb-1.5 block font-bold">{t.name}</label>
              <select id="programme-name" className={inputClass} value={b.programme ?? ""} onChange={(e) => set({ programme: (e.target.value || null) as ProgrammeId | null })}>
                <option value="">–</option>
                {PROGRAMMES.map((p) => (
                  <option key={p} value={p}>{t.programmes[p]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="programme-activity" className="mb-1.5 block font-bold">{t.activity}</label>
              <input id="programme-activity" className={inputClass} value={b.activity} maxLength={ACTIVITY_MAX} autoComplete="off" onChange={(e) => set({ activity: e.target.value })} aria-describedby="activity-hint" />
              <p id="activity-hint" className="mt-1 text-sm text-muted">{t.activityHint}</p>
            </div>
          </div>
          <fieldset className="mt-4 min-w-0">
            <legend className="mb-2 font-bold">{t.resources}</legend>
            <div className="flex flex-wrap gap-2">
              {RESOURCES.map((r) => (
                <Choice key={r.id} type="checkbox" name={`resource-${r.id}`} on={b.resources.includes(r.id)} onPick={() => set({ resources: b.resources.includes(r.id) ? b.resources.filter((x) => x !== r.id) : [...b.resources, r.id] })} data-resource={r.id}>
                  {t.resourceNames[r.id]}
                </Choice>
              ))}
            </div>
          </fieldset>
          <p className="mt-4 text-sm text-muted">{t.memory} {t.nameNote}</p>
        </section>
      )}

      {!byTopic && context && (
        <fieldset className="min-w-0" data-links>
          <legend className={`${h2} mb-3`}>{t.linkTitle} <span className="ml-1 font-sans text-xs font-bold text-ochre">{t.suggested}</span></legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {TOPICS.filter((x) => (context.topics as readonly string[]).includes(x)).map((x) => (
              <label key={x} className="cursor-pointer" data-topic={x}>
                <input type="radio" name="topic" checked={b.topicId === x} onChange={() => set({ topicId: x, form: formOf(x) })} className="peer sr-only" />
                <span className="block h-full border-l-[6px] border-edge bg-white px-4 py-3 peer-checked:border-teal peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-leaf">
                  <span className="block text-lg font-bold">
                    {format(t.form, { n: formOf(x) })}: {TOPIC_NAMES[lang][x]}
                  </span>
                  <span className="block text-muted">{t.contexts[context.id].links[x]}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{t.suggestedNote}</p>
        </fieldset>
      )}
      {!byTopic && b.context === "other" && (
        <section>
          <h2 className={h2}>{t.otherLink}</h2>
          <p className="mb-4 mt-1 text-muted">{t.otherNote}</p>
          {levelAndTopic}
        </section>
      )}

      {planReady(b) && <Approach key={`${b.topicId}-${b.context}`} lang={lang} b={b} limits={limits} />}

    </div>
  );
}

const TOPIC_NAMES: Record<Lang, Record<TopicId, string>> = {
  ms: { "f1-air-larutan": "Air dan larutan", "f1-sel-organisma": "Sel dan organisma", "f2-haba-suhu": "Haba dan suhu", "f2-ekosistem": "Ekosistem dan biodiversiti", "f3-elektrik-tenaga": "Elektrik dan tenaga", "f3-bahan-kitar-semula": "Bahan dan kitar semula" },
  en: { "f1-air-larutan": "Water and solutions", "f1-sel-organisma": "Cells and organisms", "f2-haba-suhu": "Heat and temperature", "f2-ekosistem": "Ecosystems and biodiversity", "f3-elektrik-tenaga": "Electricity and energy", "f3-bahan-kitar-semula": "Materials and recycling" },
};

/** Where both ways meet: one question, two approaches. The one that is pressed becomes the plan and is shown at once. */
function Approach({ lang, b, limits }: { lang: Lang; b: Bridge; limits: FormLimits }) {
  const t = BRIDGE_TEXT[lang];
  const p = PLAN_TEXT[lang].approach;
  const { journey, setClass } = useJourney();
  const { setPlan, setChoices, setResourced } = useLessonState();
  const router = useRouter();
  const prepared = usePreparedLesson(lang);
  const context = contextOf(b.context);
  const ready = preparedFor(b);
  const go = (path: string) => router.push(lang === "en" ? `${path}?lang=en` : path);
  const lesson = async () => {
    if (ready) {
      // A plan prepared here starts with no choices. "Continue your plan" on the homepage keeps the earlier ones.
      setChoices(ready, NO_PICKS);
      setResourced(ready, false);
      if (await prepared.load(ready)) go("/results");
      return;
    }
    const now = journey.classInfo ?? initialValues(lang, limits);
    const same = now.topicId === b.topicId;
    setClass({ ...now, form: b.form, topicId: b.topicId!, learningStandardId: same ? now.learningStandardId : "", theme: context?.theme ?? now.theme });
    go("/create");
  };
  const project = () => {
    setChoices(PROJECT_KEY, NO_PICKS);
    setResourced(PROJECT_KEY, false);
    setPlan("project");
    go("/project");
  };
  return (
    <section aria-labelledby="approach-title" className="border-t-[6px] border-teal pt-6" data-plan>
      {context && <p className="max-w-3xl font-display text-2xl font-semibold leading-snug" data-question-shown>{t.contexts[context.id].question}</p>}
      <h2 id="approach-title" className="mt-6 text-3xl">{p.title}</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2" data-approaches>
        <Card lang={lang} id="lesson" scene="create-4" words={p.lesson} note={ready ? null : p.form} choose={p.choose} onPick={() => void lesson()} />
        <Card lang={lang} id="project" scene="create-3" words={p.project} note={ready ? null : p.onlyHeat} choose={p.choose} onPick={ready ? project : null} />
      </div>
      {prepared.failed && <p role="alert" className="mt-3 font-semibold text-red-800">{p.failed}</p>}
    </section>
  );
}

function Card({ lang, id, scene, words, note, choose, onPick }: { lang: Lang; id: string; scene: SceneId; words: [string, string, string]; note: string | null; choose: string; onPick: (() => void) | null }) {
  const inside = (
    <>
      <Frame32 lang={lang} id={scene} sizes="(min-width: 40rem) 30rem, 100vw" className="w-full max-sm:aspect-[2/1]" />
      <span className="flex flex-1 items-center justify-between gap-4 px-5 py-4">
        <span>
          <span className="block font-display text-2xl font-semibold text-leaf">{words[0]}</span>
          {words[1] && <span className="block text-lg font-bold">{words[1]}</span>}
          <span className="block text-muted">{words[2]}</span>
          {note && <span className="mt-1 block text-sm font-semibold text-ochre">{note}</span>}
        </span>
        {onPick && <span className="shrink-0 bg-teal px-5 py-3 text-lg font-bold text-white">{choose}</span>}
      </span>
    </>
  );
  return onPick
    ? <button type="button" onClick={onPick} className="flex flex-col border-t-[6px] border-teal bg-white text-left hover:bg-brand-soft" data-approach={id}>{inside}</button>
    : <div className="flex flex-col border-t-[6px] border-line bg-white opacity-90" data-approach={id} data-unavailable>{inside}</div>;
}

/** What the school already has, turned into something students do at a named stage of the lesson. */
export function Uses({ lang, b }: { lang: Lang; b: Bridge }) {
  const t = BRIDGE_TEXT[lang];
  const uses = usesOf(b);
  const w = b.context && b.context !== "other" ? t.contexts[b.context] : null;
  return (
    <div data-uses>
      <h3 className="text-lg font-bold">
        {t.usesTitle}
        {b.programme && <span className="font-normal text-muted"> · {t.programmes[b.programme]}</span>}
      </h3>
      {b.activity.trim() && <p className="mt-1" data-activity-shown>{format(t.usesActivity, { activity: b.activity.trim() })}</p>}
      {uses.length === 0 ? <p className="mt-1 text-muted">{t.usesNone}</p> : (
        <dl className="mt-2 grid gap-2">
          {uses.map((r) => (
            <div key={r.id} className="grid gap-x-4 sm:grid-cols-[13rem_1fr]" data-use={r.id}>
              <dt className="font-bold">{t.stages[r.stage]} · {t.resourceNames[r.id]}</dt>
              <dd>
                {(w?.uses ?? t.usesOther)[r.id]} <span className="text-sm text-muted">ESD: {PBD_TEXT[lang].competencies[r.competency]}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-3 border-l-[6px] border-gold bg-sun-soft px-4 py-2.5 text-sun-ink" data-back><strong>{t.back}:</strong> {t.backText}</p>
    </div>
  );
}

/** The programme's part of the plan, kept beside the lesson form and the lesson. Only for the same topic. */
export function BridgeCarry({ lang, topicId }: { lang: Lang; topicId: string }) {
  const t = BRIDGE_TEXT[lang];
  const { bridge: b } = useJourney();
  if (!b || b.has !== "yes" || !b.topicId || b.topicId !== topicId || (!b.resources.length && !b.activity.trim())) return null;
  const path = b.start === "programme" ? "/programme" : "/plan";
  return (
    <details open className="border-l-[6px] border-teal bg-white px-5 py-3 print:hidden" data-bridge-carry>
      <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold text-leaf">{t.carryTitle}</summary>
      <Uses lang={lang} b={b} />
      <p className="mt-2 text-sm text-muted">
        {t.carryNote}{" "}
        <Link href={lang === "en" ? `${path}?lang=en` : path} className="font-semibold text-leaf underline">{t.edit}</Link>
      </p>
    </details>
  );
}
