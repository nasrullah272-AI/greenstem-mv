"use client";

import { useEffect, useRef, useState } from "react";
import { friendlyError } from "@/lib/client-errors";
import { dictionary, format, type Lang } from "@/lib/i18n";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { BORROW_TEXT } from "@/lib/i18n/borrow";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { SHOWCASE_TEXT } from "@/lib/i18n/showcase";
import { SPECIALIST_TEXT } from "@/lib/i18n/specialist";
import { readinessOf } from "@/lib/journey";
import { allocate, type Line } from "@/lib/mobilise";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { changeOf, ILLUSTRATION, oneDecimal, signed } from "@/lib/pbd";
import { checkConnection, reportAi } from "@/lib/offline/store";
import { READY_WEEK, WEEKS } from "@/lib/project";
import { studentWorksheet } from "@/lib/results";
import { PROGRAMME_ROWS } from "@/lib/showcase";
import { STANDALONE } from "@/lib/runtime";
import type { Lesson } from "@/lib/schema";
import { buildSlides } from "@/lib/slides";
import { INSTRUMENTS, type Instrument } from "@/lib/specialist";
import { useJourney } from "../JourneyState";
import { InstrumentPhoto } from "../Photo";
import { useLessonState, type CurrentLesson } from "../LessonState";
import { useOffline } from "../offline/useOffline";
import { SlideFrame } from "../results/SlideMode";
import Visual from "../results/Visual";
import Answers from "../toolkit/Answers";
import IntegratedRubric from "../toolkit/IntegratedRubric";

export const primary = "min-h-12 bg-teal px-6 text-lg font-bold text-white hover:bg-teal-deep";
const secondary = "min-h-12 border border-brand px-5 font-semibold text-brand hover:bg-brand-soft";
const note = "text-sm text-muted";

const slidesOf = (c: CurrentLesson) => buildSlides(c.lesson, c.input, dictionary(c.lesson.language), c.label);
/** A real slide of the lesson, scaled to the room it has. */
export function SlidePreview({ current, index, zoom }: { current: CurrentLesson; index: number; zoom: number }) {
  const slides = slidesOf(current);
  return (
    <div style={{ zoom }} data-slide={index}>
      <SlideFrame slide={slides[index]!} index={index} total={slides.length} t={dictionary(current.lesson.language).results} />
    </div>
  );
}

/** Create, first: the same two ways in as the teacher's homepage. Both work. */
export function StartPanel({ lang, onOwn, onProgramme }: { lang: Lang; onOwn: () => void; onProgramme: () => void }) {
  const t = TEACHER_TEXT[lang].starts;
  const s = SHOWCASE_TEXT[lang].begin;
  return (
    <div data-panel="start">
      <p className="mb-4 text-2xl font-bold">{s.question}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {([["own", t.curriculum, s.own, onOwn, "border-brand"], ["programme", t.programme, s.programme, onProgramme, "border-teal"]] as const).map(([id, name, steps, on, edge]) => (
          <button key={id} type="button" onClick={on} className={`flex min-h-80 flex-col border-2 border-t-[10px] bg-white p-6 text-left hover:bg-brand-soft ${edge}`} data-start-choice={id}>
            <span className="font-display text-3xl font-semibold leading-tight">{name.name}</span>
            <span className="mt-2 text-lg text-muted">{name.text}</span>
            <span className="mt-5 flex flex-col gap-1.5 text-lg">{steps.map((x) => <span key={x}><span aria-hidden="true" className="mr-2 font-bold text-leaf">✓</span>{x}</span>)}</span>
            <span className="mt-auto pt-5 text-lg font-bold text-leaf underline">{s.choose} →</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Create, next: a school that already runs a programme starts from it. Nothing new is added to the school's year. */
export function ProgrammePanel({ lang, onIntegrate }: { lang: Lang; onIntegrate: () => void }) {
  const t = SHOWCASE_TEXT[lang].programme;
  const p = PROJECT_TEXT[lang];
  return (
    <div className="flex flex-col gap-5" data-panel="programme">
      <div className="bg-brand px-5 py-3.5 text-white">
        <p className="font-bold text-sun">{t.already}</p>
        <p className="font-display text-2xl font-semibold leading-snug">{t.name}</p>
      </div>
      <table className="w-full table-fixed border-collapse text-left">
        <colgroup><col className="w-[42%]" /><col /></colgroup>
        <thead><tr className="border-b-2 border-ink">{t.head.map((h) => <th key={h} scope="col" className="py-2 pr-4">{h}</th>)}</tr></thead>
        <tbody>
          {PROGRAMME_ROWS.map((r, i) => (
            <tr key={r.id} className="anim-rise border-b border-line" style={{ animationDelay: `${i * 0.35}s` }} data-programme-row={r.id}>
              <th scope="row" className="py-3 pr-4 align-top text-lg">{t.rows[r.id].has}</th>
              <td className="py-3 align-top text-lg"><strong className="text-leaf">{format(p.week, { n: WEEKS.findIndex((w) => w.id === r.week) + 1 })}.</strong> {t.rows[r.id].use}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={onIntegrate} className={`${primary} w-fit`} data-integrate>{t.button}</button>
      <p className={note}>{t.note}</p>
    </div>
  );
}

const MATERIALS = ["plan", "slides", "worksheet", "guide", "challenge", "rubric"] as const;
type Material = (typeof MATERIALS)[number];

/** Create: the proposed project, then the real lesson and its real materials for Week 2. */
export function CreatePanel({ lang, own, ready, onPrepare }: { lang: Lang; own: boolean; ready: boolean; onPrepare: () => void }) {
  const t = SHOWCASE_TEXT[lang].create;
  const p = PROJECT_TEXT[lang];
  const { journey } = useJourney();
  const { current } = useLessonState();
  const [open, setOpen] = useState<Material>("slides");
  const r = readinessOf(journey);
  const info = journey.classInfo;
  const used = (week: string) => PROGRAMME_ROWS.filter((x) => !own && x.week === week).map((x) => SHOWCASE_TEXT[lang].programme.rows[x.id].short);
  if (!r || !info || !current) return null;
  const facts: [string, string][] = [
    [t.topic, t.topicText],
    [t.className, format(t.classText, { form: info.form!, n: journey.answers.students! })],
    [t.minutes, ready ? format(t.minutesText, { n: info.durationMinutes }) : t.projectTime],
    [t.internet, t.internetText],
  ];
  return (
    <div className="flex flex-col gap-4" data-panel="create" data-ready-lesson={ready}>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-2 md:grid-cols-[1.5fr_1.4fr_1fr_1fr]">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt className={note}>{k}</dt>
            <dd className="border-b-2 border-ink pb-1 font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      {!ready ? (
        <>
          <div className="bg-brand px-5 py-3.5 text-white">
            <p className="font-bold text-sun">{p.questionTitle}</p>
            <p className="font-display text-2xl font-semibold leading-snug">{p.question}</p>
          </div>
          <ol className="grid gap-x-4 gap-y-3 sm:grid-cols-2" data-roadmap>
            {WEEKS.map((w, i) => (
              <li key={w.id} className={`border-l-[6px] px-4 py-2.5 ${w.id === READY_WEEK ? "border-teal bg-brand-soft" : "border-edge bg-paper"}`}>
                <p className="text-sm font-bold text-leaf">
                  {format(p.week, { n: i + 1 })} · {format(p.minutes, { n: w.minutes })}
                </p>
                <p className="text-xl font-bold">{p.weeks[w.id].name}</p>
                <p className="text-lg leading-snug">{p.weeks[w.id].line}</p>
                {used(w.id).length > 0 && <p className="mt-1 text-sm font-semibold text-leaf" data-programme-week={w.id}>{SHOWCASE_TEXT[lang].programme.mark}: {used(w.id).join(", ")}</p>}
              </li>
            ))}
          </ol>
          <p className="font-semibold text-ochre">{t.proposal}</p>
          <button type="button" onClick={onPrepare} className={`${primary} w-fit`} data-prepare>
            {t.prepare}
          </button>
        </>
      ) : (
        <>
          <div className="grid items-start gap-4 md:grid-cols-[15.5rem_1fr]">
            <ul className="flex flex-col gap-1.5" aria-label={t.ready} data-materials>
              {MATERIALS.map((m, i) => (
                <li key={m} className="anim-rise" style={{ animationDelay: `${i * 0.12}s` }}>
                  <button type="button" aria-pressed={open === m} onClick={() => setOpen(m)} className={`min-h-11 w-full border-l-[6px] px-3.5 text-left font-bold ${open === m ? "border-teal bg-brand-soft" : "border-line bg-paper hover:bg-brand-soft"}`} data-material={m}>
                    {format(t.materials[m], { n: slidesOf(current).length })}
                  </button>
                </li>
              ))}
            </ul>
            <div className="h-[19rem] overflow-y-auto border border-line bg-white" data-preview={open}>
              <Preview current={current} what={open} />
            </div>
          </div>
          <LiveAdapt key={current.reference} lang={lang} />
          <p className={note}>{t.origin}</p>
        </>
      )}
    </div>
  );
}

function Preview({ current, what }: { current: CurrentLesson; what: Material }) {
  const { lesson } = current;
  const d = dictionary(lesson.language).results;
  const list = "divide-y divide-line px-5 py-2";
  if (what === "slides") return <SlidePreview current={current} index={0} zoom={0.5} />;
  if (what === "plan")
    return (
      <ol className={list}>
        {lesson.teachingSequence.map((s) => (
          <li key={s.id} className="flex gap-4 py-2">
            <strong className="w-28 shrink-0">
              {s.name}
              <span className="block text-sm font-normal text-muted">
                {s.minutes} {d.minutes}
              </span>
            </strong>
            <span>{s.studentActions[0]}</span>
          </li>
        ))}
      </ol>
    );
  if (what === "worksheet")
    return (
      <ul className={list}>
        {studentWorksheet(lesson).sections.map((s, i) => (
          <li key={i} className="py-1.5 font-semibold">
            {s.heading}
          </li>
        ))}
      </ul>
    );
  if (what === "guide") return <Visual name="fair-test-models" t={d} look="slide" className="p-3" />;
  if (what === "rubric")
    return (
      <ul className={list}>
        {lesson.rubric.criteria.map((c) => (
          <li key={c.criterion} className="py-2">
            <strong>{c.criterion}</strong>
            <span className="block text-sm text-muted">{c.levels[c.levels.length - 1]!.descriptor}</span>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="p-5">
      <p className="text-lg font-bold">{lesson.challenge?.drivingQuestion}</p>
      <ul className="mt-2 divide-y divide-line">
        {lesson.challenge?.designOptions?.map((o) => (
          <li key={o.name} className="py-2">
            <strong>{o.name}.</strong> {o.description}
          </li>
        ))}
      </ul>
    </div>
  );
}

const ASK: Record<Lang, string> = {
  ms: "Beri sokongan dan pengayaan untuk kelas yang menguji model bilik darjah dengan 12 termometer.",
  en: "Give support and extension for a class that tests classroom models with 12 thermometers.",
};
/** One genuine request to the AI service, for one part of the lesson. It never replaces the prepared lesson, and never pretends. */
function LiveAdapt({ lang }: { lang: Lang }) {
  const t = SHOWCASE_TEXT[lang].live;
  const { current } = useLessonState();
  const { connection } = useOffline();
  const [state, setState] = useState<{ kind: "idle" | "waiting" | "failed" } | { kind: "done"; value: Lesson["differentiation"]; mock: boolean }>({ kind: "idle" });
  const [seconds, setSeconds] = useState(0);
  const [why, setWhy] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const waiting = state.kind === "waiting";
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [waiting]);
  if (STANDALONE) return <p className="text-sm font-semibold" data-live="standalone">{t.standalone}</p>;
  if (!current) return null;
  const off = connection !== "online";
  const ask = async () => {
    setState({ kind: "waiting" });
    setSeconds(0);
    setWhy(null);
    request.current = new AbortController();
    try {
      const res = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: current.input, sectionId: "differentiation", lesson: current.lesson, instruction: ASK[current.lesson.language] }),
        signal: request.current.signal,
      });
      const body = (await res.json().catch(() => null)) as { section?: { differentiation?: Lesson["differentiation"] }; origin?: "mock" | "new_ai_draft" } | null;
      const value = body?.section?.differentiation;
      if (res.ok && value) {
        reportAi(body?.origin === "mock" ? "mock" : "worked");
        setState({ kind: "done", value, mock: body?.origin !== "new_ai_draft" });
        return;
      }
      if (res.status >= 500) reportAi("failed");
      setWhy(friendlyError(res.status, body, lang).message);
    } catch {
      if (request.current?.signal.aborted) return;
      void checkConnection();
    }
    setState({ kind: "failed" });
  };
  return (
    <div data-live={state.kind}>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void ask()} disabled={off || waiting} aria-busy={waiting} className={`${secondary} disabled:opacity-50`} data-live-ask>
          {t.button}
        </button>
        <span role="status" className="text-sm font-semibold">
          {off ? t.needs : waiting ? `${t.waiting}… ${seconds} ${t.seconds}` : null}
        </span>
      </div>
      {state.kind === "failed" && (
        <p role="alert" className="mt-2 border-l-[6px] border-gold bg-sun-soft px-3 py-2 text-sm text-sun-ink">
          {t.failed} {why}
        </p>
      )}
      {state.kind === "done" && (
        <div className="mt-2 border-l-[6px] border-teal bg-paper px-4 py-2 text-sm">
          <p className="font-bold text-ochre">{state.mock ? t.mock : t.done}</p>
          <ul className="list-disc pl-5">
            {[...state.value.support.slice(0, 2), ...state.value.extension.slice(0, 1)].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * The pretend request, one stage at a time. Timed here and not by an animation, so that it can also
 * be followed on a device that asks for less motion.
 */
function RequestProgress({ states, running, follow }: { states: readonly string[]; running: boolean; follow: boolean }) {
  const [done, setDone] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!running || done >= states.length) return;
    const timer = setTimeout(() => setDone(done + 1), done === 0 ? 400 : 1100);
    return () => clearTimeout(timer);
  }, [running, done, states.length]);
  // On a phone the stages are far down the page: keep them in view after the button is pressed.
  useEffect(() => {
    if (running && follow) list.current?.scrollIntoView({ block: "center" });
  }, [running, follow]);
  return (
    <ol ref={list} className="flex min-w-72 flex-1 text-sm font-bold" data-states data-done={done}>
      {states.map((s, i) => (
        <li key={s} className={`flex-1 border-t-[6px] pt-1.5 ${i < done ? "border-teal text-leaf" : "border-line text-muted"}`}>
          <span aria-hidden="true" className={`mr-1.5 flex h-5 w-5 items-center sm:inline-flex justify-center rounded-full border-2 text-xs ${i < done ? "border-teal bg-teal text-white" : "border-edge"}`}>
            {i < done ? "✓" : i + 1}
          </span>
          {s}
        </li>
      ))}
      <li className="sr-only" role="status">
        {done > 0 ? states[done - 1] : ""}
      </li>
    </ol>
  );
}

/** Access: the allocation rules, as one short table. */
export function AccessPanel({ lang, requested, onRequest, onBorrow }: { lang: Lang; requested: boolean; onRequest: () => void; onBorrow: () => void }) {
  const t = SHOWCASE_TEXT[lang].access;
  const names = MOBILISE_TEXT[lang].needs.items;
  const kit = SPECIALIST_TEXT[lang].kit.instruments;
  const { journey } = useJourney();
  const [presses, setPresses] = useState(0);
  const r = readinessOf(journey);
  if (!r) return null;
  const isInstrument = (x: string): x is Instrument => (INSTRUMENTS as readonly string[]).includes(x);
  const lines = allocate(r, journey.answers).filter((l) => l.item === "thermometers" || (isInstrument(l.item) && l.source !== "notChosen"));
  // What the school has comes first, then what is missing.
  lines.sort((a, b) => Number(a.source !== "assets") - Number(b.source !== "assets"));
  const from = (l: Line) => (l.source === "assets" ? (l.have !== null && l.need !== null ? format(t.count, { have: l.have, need: l.need }) : t.school) : MOBILISE_TEXT[lang].needs.sources[l.source].replace(/\s*\(.*\)$/, ""));
  return (
    <div data-panel="access" data-requested={requested}>
      <p className="mb-3 text-xl font-bold">{t.question}</p>
      <table className="w-full border-collapse border-t-2 border-ink">
        <thead>
          <tr className="text-left text-sm">
            {t.head.map((h, i) => (
              <th key={h} scope="col" className={`border-b border-line py-2 pr-3 ${i === 1 ? "hidden sm:table-cell" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.item} data-line={l.item} data-source={l.source}>
              <th scope="row" className="border-b border-line py-1.5 pr-3 text-left">
                <span className="flex items-center gap-3">
                  {isInstrument(l.item) ? <InstrumentPhoto lang={lang} name={l.item} className="w-14 sm:w-[4.5rem]" /> : <span className="hidden w-[4.5rem] shrink-0 sm:block" />}
                  <span>
                    {names[l.item]}
                    {/* On a phone the question goes under the name, so that the table fits. */}
                    <span className="block text-sm font-normal sm:hidden">{isInstrument(l.item) ? kit[l.item].question : t.air}</span>
                  </span>
                </span>
              </th>
              <td className="hidden border-b border-line py-1.5 pr-3 sm:table-cell">{isInstrument(l.item) ? kit[l.item].question : t.air}</td>
              <td className={`w-28 border-b border-line py-1.5 font-bold sm:w-52 ${l.source === "assets" ? "text-leaf" : "text-ochre"}`}>{from(l)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="my-3 flex flex-wrap items-baseline gap-x-5">
        <p className="text-lg font-bold">{t.without}</p>
        {requested && (
          <p className="text-sm" data-plan-adapts>
            <strong className="text-leaf">{SHOWCASE_TEXT[lang].adapts.title}</strong> {SHOWCASE_TEXT[lang].adapts.kit}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={() => {
            setPresses((n) => n + 1);
            if (!requested) onRequest();
          }}
          className={primary}
          data-request
        >
          {requested ? SHOWCASE_TEXT[lang].play : t.request}
        </button>
        <RequestProgress key={`${requested}-${presses}`} states={t.states} running={requested} follow={presses > 0} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
        <p className="text-sm font-semibold text-ochre">{t.simulated}</p>
        {requested && (
          <button type="button" onClick={onBorrow} className="min-h-11 font-semibold text-leaf underline" data-to-borrow>
            {BORROW_TEXT[lang].from}
          </button>
        )}
      </div>
    </div>
  );
}

/** Measure: the printed PBD–ESD guide beside one student's answer, then what a programme could learn from matched evidence. Nothing is entered. */
export function MeasurePanel({ lang, seen, onSeen }: { lang: Lang; seen: boolean; onSeen: () => void }) {
  const t = SHOWCASE_TEXT[lang].measure;
  const p = PBD_TEXT[lang];
  if (!seen)
    return (
      <div className="min-w-0" data-panel="measure" data-seen={false}>
        <p className="text-xl font-bold">{p.message}</p>
        <p className="mt-1">{t.classroom}</p>
        <div className="mt-3 overflow-x-auto border border-line p-3 shadow-[0_6px_24px_rgba(23,43,54,0.10)]" data-printed>
          <p className="mb-2 font-bold text-leaf">PBD–ESD Toolkit · {t.excerpt}</p>
          <div className="min-w-[34rem]"><IntegratedRubric lang={lang} only={[2, 4, 5]} /></div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <p className={`${note} min-w-52 flex-1`}>{p.rubric.status}</p>
          <button type="button" onClick={onSeen} className={primary} data-evidence>{t.see}</button>
        </div>
      </div>
    );
  const c = changeOf(ILLUSTRATION)!;
  const bars = [[t.before, c.before, ILLUSTRATION.before], [t.after, c.after, ILLUSTRATION.after]] as const;
  return (
    <div data-panel="measure" data-seen>
      <p className="text-xl font-bold">{t.message}</p>
      <div className="mt-3"><Answers lang={lang} /></div>
      <p className="mt-3 border-l-[6px] border-teal pl-4" data-school-answer><strong>{t.school}</strong> {STRATEGY_TEXT[lang].cycle.answers.map(([k]) => k).join(" · ")}. <span className="text-muted">{t.schoolNote}</span></p>
      <section className="mt-4 border-t-2 border-ink pt-3" data-aggregate>
        <h2 className="font-sans text-lg font-bold">{t.programme}</h2>
        <p className={note}>{t.criterion}</p>
        <div className="mt-2 grid items-center gap-x-8 gap-y-3 sm:grid-cols-[1fr_auto]">
          <dl>
            {bars.map(([k, share, n]) => (
              <div key={k} className="grid grid-cols-[5.5rem_1fr_12rem] items-center gap-3 py-1">
                <dt>{k}</dt>
                <dd aria-hidden="true" className="h-4 bg-brand-soft"><div className="h-full bg-teal" style={{ width: `${share}%` }} /></dd>
                <dd className="tabular-nums"><strong>{oneDecimal(share)}%</strong> · {format(t.of, { n, all: ILLUSTRATION.matched })}</dd>
              </div>
            ))}
          </dl>
          <p><strong className="block text-3xl tabular-nums" data-change>{signed(c.points)}</strong>{t.points}</p>
        </div>
        <p className="mt-2 inline-block bg-sun-soft px-3 py-1.5 font-semibold text-sun-ink">{t.illustrative}</p>
      </section>
    </div>
  );
}

/** Fairness: the connection as it really is, and what that changes. */
export function FairnessPanel({ lang, open }: { lang: Lang; open: boolean }) {
  const t = SHOWCASE_TEXT[lang].fairness;
  const { connection } = useOffline();
  const { current } = useLessonState();
  const off = STANDALONE || connection === "offline";
  const list = (items: string[], ok: boolean) => (
    <ul className="text-lg">
      {items.map((x) => (
        <li key={x} className={`border-b border-line py-1.5 ${ok ? "font-semibold" : "text-muted"}`}>
          {ok && (
            <span aria-hidden="true" className="mr-2.5 font-bold text-leaf">
              ✓
            </span>
          )}
          {x}
        </li>
      ))}
    </ul>
  );
  if (open && current)
    return (
      <div data-panel="fairness" data-open="lesson" data-off={off}>
        <SlidePreview current={current} index={Math.max(0, slidesOf(current).findIndex((s) => s.visual?.name === "fair-test-models"))} zoom={0.72} />
        <p className="mt-2 font-semibold">{format(t.slide, { n: slidesOf(current).findIndex((s) => s.visual?.name === "fair-test-models") + 1, all: slidesOf(current).length })}</p>
        <p className="mt-1 text-lg font-bold">{t.same}</p>
        {off && <p className="mt-1 font-semibold text-ochre">{t.aiOff}</p>}
      </div>
    );
  return (
    <div data-panel="fairness" data-off={off}>
      <h1 className="text-[2.5rem] leading-[1.08]">{STANDALONE ? t.standalone : off ? t.offline : t.question}</h1>
      <p role="status" className={`mt-2 text-xl font-bold ${off ? "text-ochre" : "text-leaf"}`} data-reveal>
        {STANDALONE ? t.standaloneText : off ? t.offlineText : connection === "checking" ? t.checking : `${t.online}. ${t.onlineText}`}
      </p>
      {!off && <p className="mt-1">{t.turnOff}</p>}
      <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <div>
          <h2 className="mb-1 border-b-4 border-teal pb-1.5 font-sans text-lg font-bold">{t.works}</h2>
          {list(t.worksList, true)}
        </div>
        <div>
          <h2 className="mb-1 border-b-4 border-edge pb-1.5 font-sans text-lg font-bold">{t.needs}</h2>
          {list(t.needsList, false)}
        </div>
      </div>
    </div>
  );
}
