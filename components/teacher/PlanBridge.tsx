"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ACTIVITY_MAX, CONTEXTS, contextOf, contextsFor, formOf, newBridge, planReady, preparedFor, PROGRAMMES, RESOURCES, usesOf, COOL_SCHOOL, type Bridge, type HasProgramme, type ProgrammeId, type TopicId } from "@/lib/bridge";
import { initialValues, type FormLimits } from "@/lib/form";
import { format, type Lang } from "@/lib/i18n";
import { BRIDGE_TEXT } from "@/lib/i18n/bridge";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { SELECTED } from "@/lib/pbd";
import type { SceneId } from "@/lib/scenes";
import { chipClass, inputClass } from "../fields";
import { Frame32, noteOf } from "../Photo";
import { useJourney } from "../JourneyState";
import { useCurriculumLists } from "../useCurriculumLists";
import { usePreparedLesson } from "../usePreparedLesson";

const TOPICS = [...new Set(CONTEXTS.flatMap((c) => c.topics))].sort() as TopicId[];
const h2 = "font-sans text-xl font-bold";
const primary = "min-h-12 bg-teal px-5 py-2.5 text-center text-lg font-bold text-white hover:bg-teal-deep";
const secondary = "min-h-12 border-2 border-brand px-5 py-2.5 text-center text-lg font-bold text-brand hover:bg-brand-soft";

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
              <Choice key={x.topicId} name="topic" on={b.topicId === x.topicId} onPick={() => set({ topicId: x.topicId, ...(byTopic ? { context: contextsFor(x.topicId)[0]?.id ?? null } : {}) })} data-topic={x.topicId}>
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
            <span className="font-bold">{t.subject}:</span> {t.science}. <span className="text-sm text-muted">{t.scienceOnly}</span>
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

      {byTopic && b.topicId && (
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

      {byTopic && b.topicId && b.context && (
        <fieldset className="min-w-0" data-has>
          <legend className={`${h2} mb-3`}>{t.hasTitle}</legend>
          <div className="flex flex-wrap gap-2">
            {(["yes", "no", "unsure"] as HasProgramme[]).map((x) => (
              <Choice key={x} name="has" on={b.has === x} onPick={() => set({ has: x })} data-has-option={x}>
                {t.has[x]}
              </Choice>
            ))}
          </div>
          {(b.has === "no" || b.has === "unsure") && (
            <p role="status" className="mt-3 border-l-[6px] border-teal bg-white px-4 py-3 text-lg" data-no-problem>
              {t.noProblem}
            </p>
          )}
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

      {planReady(b) && <Plan lang={lang} b={b} limits={limits} />}

      {byTopic && !planReady(b) && (
        <p className="flex flex-wrap gap-x-6 border-t border-line pt-3">
          <Link href={lang === "en" ? "/create?lang=en" : "/create"} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-direct-lesson>{t.fillForm}</Link>
          <Link href={lang === "en" ? "/project?lang=en" : "/project"} className="inline-flex min-h-11 items-center font-semibold text-leaf underline" data-direct-project>{t.projectOpen}</Link>
        </p>
      )}
    </div>
  );
}

const TOPIC_NAMES: Record<Lang, Record<TopicId, string>> = {
  ms: { "f1-air-larutan": "Air dan larutan", "f1-sel-organisma": "Sel dan organisma", "f2-haba-suhu": "Haba dan suhu", "f2-ekosistem": "Ekosistem dan biodiversiti", "f3-elektrik-tenaga": "Elektrik dan tenaga", "f3-bahan-kitar-semula": "Bahan dan kitar semula" },
  en: { "f1-air-larutan": "Water and solutions", "f1-sel-organisma": "Cells and organisms", "f2-haba-suhu": "Heat and temperature", "f2-ekosistem": "Ecosystems and biodiversity", "f3-elektrik-tenaga": "Electricity and energy", "f3-bahan-kitar-semula": "Materials and recycling" },
};

/** Where both ways meet: what students will ask and learn, how the school's own resources are used, and the next step. */
function Plan({ lang, b, limits }: { lang: Lang; b: Bridge; limits: FormLimits }) {
  const t = BRIDGE_TEXT[lang];
  const { journey, setClass } = useJourney();
  const router = useRouter();
  const prepared = usePreparedLesson(lang);
  const context = contextOf(b.context);
  const w = context && t.contexts[context.id];
  const ready = preparedFor(b);
  const kind = ready === COOL_SCHOOL.programme ? "programme" : "plain";
  const go = (path: string) => router.push(lang === "en" ? `${path}?lang=en` : path);
  const fill = () => {
    const now = journey.classInfo ?? initialValues(lang, limits);
    const same = now.topicId === b.topicId;
    setClass({ ...now, form: b.form, topicId: b.topicId!, learningStandardId: same ? now.learningStandardId : "", theme: context?.theme ?? now.theme });
    go("/create");
  };
  const topic = TOPIC_NAMES[lang][b.topicId as TopicId];
  const facts: [string, ReactNode][] = [
    ...(w ? [[t.concepts, w.concepts.join(" · ")] as [string, ReactNode]] : []),
    [t.esdTitle, SELECTED.map((c) => PBD_TEXT[lang].competencies[c]).join(" · ")],
    ...(b.has === "yes" ? [[t.programme, <><strong>{b.programme ? t.programmes[b.programme] : (w?.name ?? t.otherTheme)}{b.programme && w && ` · ${w.name}`}</strong><span className="block text-muted">{t.programmeUse}</span></>] as [string, ReactNode]] : []),
    [t.outcome, t.outcomeText],
  ];
  return (
    <section aria-labelledby="plan-title" className="border-t-[6px] border-teal bg-white p-5 sm:p-8" data-plan>
      <p className="font-bold text-leaf">CREATE · {t.planTitle}</p>
      <h2 id="plan-title" className="mt-1 text-4xl">{ready ? "Cool School, Zero Energy" : (w?.name ?? topic)}</h2>
      <p className="mt-1 text-lg text-muted">{format(t.scienceForm, { n: b.form ?? "", topic })}</p>
      {w && (
        <>
          <p className="mt-6 text-sm font-bold text-leaf">{t.question}</p>
          <p className="max-w-3xl font-display text-2xl font-semibold leading-snug sm:text-[1.75rem]" data-question-shown>{w.question}</p>
          <h3 className="mt-6 text-sm font-bold text-leaf">{t.focus}</h3>
          <dl className="mt-2 grid gap-x-6 gap-y-4 sm:grid-cols-3" data-focus>
            {w.focus.map((x, i) => <div key={x} className="flex items-center gap-3"><Side i={i} /><div><dt className="text-sm text-muted">{t.dimensions[i]}</dt><dd className="text-lg font-bold leading-snug">{x}</dd></div></div>)}
          </dl>
        </>
      )}
      <dl className="mt-6 border-t border-line" data-plan-facts>
        {facts.map(([k, v]) => <div key={k} className="grid gap-x-6 border-b border-line py-2.5 sm:grid-cols-[11rem_1fr]"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {b.has === "yes" && <Details title={t.usesMore} name="uses"><Uses lang={lang} b={b} /></Details>}
      <Details title={t.objectivesMore} name="objectives">
        {w ? (
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-3" data-objectives>{w.objectives.map((o, i) => <div key={o}><dt className="text-sm font-bold text-leaf">{t.dimensions[i]}</dt><dd>{o}</dd></div>)}</dl>
        ) : <p>{t.ownObjective}</p>}
        <p className="mt-4"><strong>{t.match}:</strong> {w?.links[b.topicId as TopicId] ?? topic} {t.suggestedNote}</p>
        {b.context === "energy" && <p className="mt-2 font-semibold" data-temperature>{t.temperature}</p>}
        {w && <dl className="mt-4 grid gap-3 sm:grid-cols-3" data-activities>{([[t.asLesson, w.lesson], [t.asProject, w.project], [t.evidence, w.evidence]] as const).map(([k, v]) => <div key={k}><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}</dl>}
        <p className="mt-3 text-sm text-muted">{t.evidenceNote}</p>
        {b.has !== "yes" && <div className="mt-4" data-local><h3 className="font-bold">{t.localTitle}</h3><ul className="mt-1 list-disc space-y-0.5 pl-5">{t.localItems.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      </Details>
      <h3 className="mt-8 font-display text-2xl font-semibold">{t.approach}</h3>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:gap-8" data-approaches>
        <Approach lang={lang} scene="create-4" title={t.lesson} time={ready ? t.lessonTime : null} line={t.lessonLine} state={ready ? t.edition[kind] : t.formOnly} id="lesson">
          {ready ? (
            <>
              <button type="button" onClick={() => void prepared.open(ready)} className={`${primary} w-full`} data-prepared={ready} data-primary>{t.openLesson}</button>
              {prepared.failed && <p role="alert" className="font-semibold text-red-800">{t.unavailable}</p>}
              <p className="flex flex-wrap gap-x-5">
                <button type="button" onClick={fill} className="min-h-11 font-semibold text-leaf underline" data-fill>{t.adapt}</button>
                <button type="button" onClick={async () => { if (await prepared.load(ready)) go("/kit"); }} className="min-h-11 font-semibold text-leaf underline" data-to-prepare>{t.toPrepare}</button>
              </p>
            </>
          ) : <button type="button" onClick={fill} className={`${primary} w-full`} data-fill data-primary>{t.fillForm}</button>}
        </Approach>
        <Approach lang={lang} scene="create-3" title={t.project} time={t.projectTime} line={t.projectLine} state={ready ? t.projectReady : `${t.projectOnly} ${t.projectReady}`} id="project">
          <button type="button" onClick={() => go("/project")} className={`${secondary} w-full`} data-to-project>{t.openProject}</button>
        </Approach>
      </div>
      <p className="mt-3 text-sm text-muted">{noteOf(lang, ["create-4"])}</p>
    </section>
  );
}

const Details = ({ title, name, children }: { title: string; name: string; children: ReactNode }) => (
  <details className="border-b border-line" data-more={name}>
    <summary className="min-h-12 cursor-pointer py-3 font-bold text-leaf underline">{title}</summary>
    <div className="pb-5">{children}</div>
  </details>
);

/** Environmental, social and economic: a leaf, two people, coins. */
const SIDES = ["M5 19c0-9 6-14 15-14 0 9-5 15-13 15-1 0-2-.5-2-1zM5 20c2-5 5-8 9-10", "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 2.5-6 6-6s6 2 6 6M16 5.5a3 3 0 0 1 0 5.5M18 14.5c2 .8 3 2.6 3 5.5", "M12 9c4 0 7-1.3 7-3s-3-3-7-3-7 1.3-7 3 3 3 7 3zM5 6v6c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3 3 7 3s7-1.3 7-3v-6"];
const Side = ({ i }: { i: number }) => (
  <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center bg-brand-soft text-brand">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={SIDES[i]} /></svg>
  </span>
);

function Approach({ lang, scene, title, time, line, state, id, children }: { lang: Lang; scene: SceneId; title: string; time: string | null; line: string; state: string; id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col" data-approach={id}>
      <Frame32 lang={lang} id={scene} sizes="(min-width: 40rem) 26rem, 100vw" className="max-sm:aspect-[2/1]" />
      <h4 className="mt-3 font-sans text-xl font-bold leading-snug">{title}</h4>
      <p className="mt-0.5 text-lg">{time && <strong>{time}. </strong>}{line}</p>
      <p className="mb-3 mt-1 text-sm text-muted sm:min-h-10">{state}</p>
      <div className="flex flex-col items-start gap-1">{children}</div>
    </div>
  );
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
