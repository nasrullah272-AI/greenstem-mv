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
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { ACTIONS } from "@/lib/teacher";
import { chipClass, inputClass } from "../fields";
import { useJourney } from "../JourneyState";
import { useCurriculumLists } from "../useCurriculumLists";
import { usePreparedLesson } from "../usePreparedLesson";

const TOPICS = [...new Set(CONTEXTS.flatMap((c) => c.topics))].sort() as TopicId[];
const h2 = "font-sans text-xl font-bold";
const primary = "min-h-12 bg-teal px-5 py-2.5 text-left font-bold text-white hover:bg-teal-deep";
const secondary = "min-h-12 border border-brand px-5 py-2.5 text-left font-bold text-brand hover:bg-brand-soft";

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
          <legend className={`${h2} mb-3`}>{t.contextTitle}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {contextsFor(b.topicId).map((c) => (
              <label key={c.id} className="cursor-pointer" data-context={c.id}>
                <input type="radio" name="context" checked={b.context === c.id} onChange={() => set({ context: c.id })} className="peer sr-only" />
                <span className="block h-full border-l-[6px] border-edge bg-white px-4 py-3 peer-checked:border-teal peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-leaf">
                  <span className="text-xs font-bold text-ochre">{t.suggested}</span>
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
          <legend className={`${h2} mb-3`}>{t.linkTitle}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {TOPICS.filter((x) => (context.topics as readonly string[]).includes(x)).map((x) => (
              <label key={x} className="cursor-pointer" data-topic={x}>
                <input type="radio" name="topic" checked={b.topicId === x} onChange={() => set({ topicId: x, form: formOf(x) })} className="peer sr-only" />
                <span className="block h-full border-l-[6px] border-edge bg-white px-4 py-3 peer-checked:border-teal peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-leaf">
                  <span className="text-xs font-bold text-ochre">{t.suggested}</span>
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
  return (
    <section aria-labelledby="plan-title" className="border-t-[6px] border-teal bg-white p-5 sm:p-7" data-plan>
      <h2 id="plan-title" className="text-3xl">{t.planTitle}</h2>
      {w && (
        <>
          <p className="mt-4 font-bold text-leaf">{t.question}</p>
          <p className="font-display text-xl font-semibold leading-snug sm:text-2xl">{w.question}</p>
          <p className="mt-3"><strong>{t.concepts}:</strong> {w.concepts.join(", ")}</p>
        </>
      )}
      <h3 className="mt-5 text-lg font-bold">{t.objectives}</h3>
      {w ? (
        <dl className="mt-1 grid gap-x-6 gap-y-2 sm:grid-cols-3" data-objectives>
          {w.objectives.map((o, i) => (
            <div key={o}>
              <dt className="text-sm font-bold text-leaf">{t.dimensions[i]}</dt>
              <dd>{o}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-1">{t.ownObjective}</p>
      )}
      {b.has === "yes" ? <Uses lang={lang} b={b} /> : (
        <div className="mt-5" data-local>
          <h3 className="text-lg font-bold">{t.localTitle}</h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{t.localItems.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      )}
      {w && (
        <details className="mt-5 border-t border-line pt-1" data-more>
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.activities} · {t.evidence}</summary>
          <dl className="grid gap-3 pt-1 sm:grid-cols-3" data-activities>
            {([[t.asLesson, w.lesson], [t.asProject, w.project], [t.evidence, w.evidence]] as const).map(([k, v]) => (
              <div key={k}><dt className="font-bold">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3">{t.esd} {SELECTED.map((c) => PBD_TEXT[lang].competencies[c]).join(", ")}.</p>
          <p className="mt-1 text-sm text-muted">{t.evidenceNote}</p>
        </details>
      )}
      <h3 className="mt-6 border-t border-line pt-4 text-xl font-bold">{t.approach}</h3>
      <div className="mt-3 grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col items-start gap-2">
          <h4 className="font-bold">{t.lesson}</h4>
          {ready ? (
            <>
              <button type="button" onClick={async () => { if (await prepared.load(ready)) go("/kit"); }} className={primary} data-to-prepare data-primary>{t.toPrepare}</button>
              <button type="button" onClick={() => void prepared.open(ready)} className="min-h-11 text-left font-semibold text-leaf underline" data-prepared={ready}>{t.prepared[kind]}</button>
              <p className="text-sm text-muted">{t.preparedNote[kind]}</p>
              {prepared.failed && <p role="alert" className="font-semibold text-red-800">{t.unavailable}</p>}
              <button type="button" onClick={fill} className="min-h-11 font-semibold text-leaf underline" data-fill>{t.fillForm}</button>
            </>
          ) : (
            <>
              <button type="button" onClick={fill} className={primary} data-fill>{t.fillForm}</button>
              <p className="text-sm text-muted">{t.formOnly}</p>
            </>
          )}
        </div>
        <div className="flex flex-col items-start gap-2">
          <h4 className="font-bold">{t.project}</h4>
          <button type="button" onClick={() => go("/project")} className={secondary} data-to-project>{t.projectOpen}</button>
          <p className="text-sm text-muted">{t.projectOnly}</p>
        </div>
      </div>
      <p className="mt-6 flex flex-wrap items-center gap-x-5 border-t border-line pt-3">
        <strong>{t.support}</strong>
        {ACTIONS.slice(1).map((a) => (
          <Link key={a.id} href={lang === "en" ? `${a.path}?lang=en` : a.path} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">{TEACHER_TEXT[lang].actions[a.id].name}</Link>
        ))}
      </p>
    </section>
  );
}

/** What the school already has, turned into something students do at a named stage of the lesson. */
export function Uses({ lang, b }: { lang: Lang; b: Bridge }) {
  const t = BRIDGE_TEXT[lang];
  const uses = usesOf(b);
  const w = b.context && b.context !== "other" ? t.contexts[b.context] : null;
  return (
    <div className="mt-5" data-uses>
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
