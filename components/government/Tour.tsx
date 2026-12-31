"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { statusOf } from "@/lib/decision";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { TOUR_TEXT } from "@/lib/i18n/tour";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { HEADLINES, INDICATORS, resultsOf, type HeadlineId, type PilotData } from "@/lib/performance";
import type { AreaId } from "@/lib/scenario";
import { AWAY, breakdown, FINISHED, helpFirst, pilotResult, reachedAt, TOUR, valueAt, YEAR, type YearId } from "@/lib/tour";
import { PILOT, rm } from "@/lib/value";
import Timetable from "./Timetable";

/** A figure that runs to its new value when a decision changes it. Assistive technology reads only the final value. */
function Count({ to, show, from = to }: { to: number; show: (n: number) => string; from?: number }) {
  const [now, setNow] = useState(from);
  const last = useRef(from);
  useEffect(() => {
    const start = last.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let began: number | null = null;
    let id = 0;
    const tick = (time: number) => {
      began ??= time;
      const part = still ? 1 : Math.min(1, (time - began) / 1300);
      last.current = part === 1 ? to : start + (to - start) * (1 - (1 - part) ** 3);
      setNow(last.current);
      if (part < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [to]);
  return <><span className="sr-only">{show(to)}</span><span aria-hidden="true">{show(now)}</span></>;
}

function Figure({ name, id, value, from, show, tone = "text-ink" }: { name: string; id: string; value: number; from?: number; show: (n: number) => string; tone?: string }) {
  return (
    <div className="flex flex-col-reverse justify-end border-t-4 border-teal pt-2" data-figure={id} data-value={value}>
      <dt className="leading-snug sm:text-lg">{name}</dt>
      <dd className={`text-xl font-bold sm:text-5xl tabular-nums transition-colors duration-700 ${tone}`}><Count to={value} from={from} show={show} /></dd>
    </div>
  );
}

function Choices<T extends string | number>({ title, options, value, onChoose }: { title: string; options: readonly (readonly [T, string])[]; value: T | null; onChoose: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-lg font-bold">{title}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={value === id} onClick={() => onChoose(id)} className={`min-h-14 border-2 border-brand px-6 text-lg font-bold ${value === id ? "bg-brand text-white" : "bg-white text-brand hover:bg-brand-soft"}`} data-choice={id}>
            {value === id && "✓ "}{name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
const Message = ({ children, good }: { children: ReactNode; good?: boolean }) => <p className={`anim-rise w-fit border-l-8 px-5 py-3 text-2xl font-bold ${good ? "border-teal bg-brand-soft text-leaf" : "border-gold bg-sun-soft text-sun-ink"}`} data-message>{children}</p>;
const whole = (n: number) => Math.round(n).toLocaleString("en-US");
const percent = (n: number) => `${n.toFixed(1)}%`;
const money = (n: number) => rm(Math.round(n));

function Real({ lang }: { lang: Lang }) {
  const t = TOUR_TEXT[lang].real;
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
        <Figure id="schools" name={t.schools} value={PILOT.schools} from={0} show={whole} />
        <Figure id="students" name={t.students} value={PILOT.pupils} from={0} show={(n) => `±${whole(n)}`} />
        <Figure id="weeks" name={t.weeks} value={PILOT.weeks} from={0} show={whole} />
        <Figure id="planned" name={t.planned} value={PILOT.planned} from={0} show={money} />
      </dl>
      <div>
        <p className="mb-3 text-xl font-bold">{t.five}</p>
        <ul className="grid gap-x-5 gap-y-2 sm:grid-cols-3 lg:grid-cols-5" data-five-names>{HEADLINES.map((id, i) => <li key={id} className="anim-rise border-l-[6px] border-edge bg-paper px-4 py-3 text-lg font-bold leading-snug" style={{ animationDelay: `${0.8 + i * 0.25}s` }}>{STRATEGY_TEXT[lang].headlines.items[id].name}</li>)}</ul>
      </div>
      <Message>{t.note}</Message>
    </>
  );
}

const LINE: Record<YearId, string> = { met: "#087f8c", thinking: "#3f5fc4", time: "#b06f00" };
const RUN = 8500;
/** A simulated year that draws itself. Each target is checked at the moment its line crosses it. */
function Year({ lang }: { lang: Lang }) {
  const t = TOUR_TEXT[lang].year;
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let began: number | null = null;
    let id = 0;
    const tick = (time: number) => {
      began ??= time + 500;
      const part = still ? 1 : Math.max(0, Math.min(1, (time - began) / RUN));
      setAt(part * 3);
      if (part < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [run]);
  const W = 720, H = 372, L = 46, R = 26, T = 14, B = 34;
  const x = (q: number) => L + 14 + (q / 3) * (W - L - R - 14);
  const y = (v: number) => T + (1 - v / 100) * (H - T - B);
  const done = at >= 3;
  const hits = YEAR.map((s) => reachedAt(s.values, s.target));
  const drawn = (values: readonly number[]) => [...values.slice(0, Math.floor(at) + 1).map((v, i) => `${x(i)},${y(v)}`), `${x(at)},${y(valueAt(values, at))}`].join(" ");
  const grown = YEAR[1].values[3]! - YEAR[1].values[0]!;
  return (
    <>
      <div className="grid items-center gap-x-10 gap-y-5 lg:grid-cols-[1.65fr_1fr]" data-year={done ? "done" : "running"}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={YEAR.map((s) => `${t.names[s.id]}: ${s.values[0]!.toFixed(0)}% – ${s.values[3]!.toFixed(0)}%`).join(". ")} className="w-full">
          {[0, 25, 50, 75, 100].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d5dde2" /><text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize="15" fill="#465a66">{v}</text></g>)}
          {[0, 1, 2, 3].map((q) => <text key={q} x={x(q)} y={H - 8} textAnchor={q === 3 ? "end" : "middle"} fontSize="16" fontWeight={at >= q ? 700 : 400} fill={at >= q ? "#172b36" : "#465a66"}>{format(t.quarter, { n: q + 1 })}</text>)}
          {YEAR.map((s) => s.target !== null && <line key={s.id} x1={L} x2={W - R} y1={y(s.target)} y2={y(s.target)} stroke={LINE[s.id]} strokeWidth="1.5" strokeDasharray="3 6" />)}
          <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} stroke="#172b36" strokeWidth="1.5" opacity="0.35" />
          {YEAR.map((s) => (
            <g key={s.id}>
              <polyline points={drawn(s.values)} fill="none" stroke={LINE[s.id]} strokeWidth="5" strokeLinejoin="round" strokeDasharray={s.guide ? "11 7" : undefined} />
              <circle cx={x(at)} cy={y(valueAt(s.values, at))} r="9" fill={LINE[s.id]} stroke="#ffffff" strokeWidth="3" />
            </g>
          ))}
          {YEAR.map((s, i) => hits[i] !== null && at >= hits[i]! && (
            <g key={s.id} className="anim-rise" data-flag={s.id}>
              <circle cx={x(hits[i]!)} cy={y(s.target!)} r="15" fill="#ffffff" stroke={LINE[s.id]} strokeWidth="3" />
              <text x={x(hits[i]!)} y={y(s.target!) + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill={LINE[s.id]}>✓</text>
            </g>
          ))}
        </svg>
        <ul className="flex flex-col gap-3">
          {YEAR.map((s, i) => {
            const hit = hits[i] !== null && at >= hits[i]!;
            return (
              <li key={s.id} className="border-l-[8px] bg-paper px-4 py-2.5" style={{ borderColor: LINE[s.id] }} data-series={s.id} data-hit={s.target === null ? "none" : hit}>
                <p className="font-bold leading-snug">{t.names[s.id]}</p>
                <p className="flex flex-wrap items-baseline gap-x-4"><strong className="text-4xl tabular-nums" data-running>{valueAt(s.values, at).toFixed(0)}%</strong><span className={`font-semibold ${hit ? "text-leaf" : "text-muted"}`}>{s.target === null ? t.open : hit ? `✓ ${t.reached}` : t.notYet}{s.target !== null && ` · ${format(t.target, { n: s.target })}`}</span></p>
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-live="polite" className="flex min-h-16 flex-wrap items-center gap-x-6 gap-y-2">
        {done ? <Message good>{format(t.done, { n: hits.filter((h) => h !== null).length, all: YEAR.filter((s) => s.target !== null).length, p: grown.toFixed(0) })}</Message> : <p className="text-xl text-muted">{t.running}</p>}
        {done && <button type="button" onClick={() => { setAt(0); setRun(run + 1); }} className="min-h-11 font-semibold text-leaf underline" data-replay>↻ {t.replay}</button>}
      </div>
      <p className="-mt-3 text-sm text-muted">{t.guide}</p>
    </>
  );
}

function Gap({ lang, choice, onChoose }: { lang: Lang; choice: AreaId | null; onChoose: (a: AreaId) => void }) {
  const t = TOUR_TEXT[lang].gap;
  const target = INDICATORS.fulfilment.target;
  const r = helpFirst(choice);
  return (
    <>
      <div className="grid items-start gap-x-14 gap-y-6 lg:grid-cols-[1fr_1.3fr]">
        <dl className="grid grid-cols-2 gap-x-8">
          <Figure id="met" name={t.met} value={r.share} from={0} show={percent} />
          <Figure id="waiting" name={t.waiting} value={r.waiting} from={0} show={whole} tone={r.gained ? "text-leaf" : "text-ochre"} />
        </dl>
        <div>
          <ul className="flex flex-col gap-4">
            {r.areas.map((a) => (
              <li key={a.id} className="grid grid-cols-[7.5rem_1fr_5.5rem] items-center gap-3 text-lg" data-area-bar={a.id}>
                <span className="font-bold">{t.help[a.id]}</span>
                <span aria-hidden="true" className="relative block h-9 bg-[#e3e9ec]">
                  <span className={`block h-full transition-[width,background-color] duration-[1300ms] ease-out ${a.share < target ? "bg-[#c77f00]" : "bg-teal"}`} style={{ width: `${a.share}%` }} />
                  <span className="absolute -inset-y-1 w-1 bg-ink" style={{ left: `${target}%` }} />
                </span>
                <strong className="text-right tabular-nums"><Count to={a.share} from={0} show={percent} /></strong>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-right font-semibold">| {format(t.target, { n: target })}</p>
        </div>
      </div>
      <Choices title={t.choose} options={r.areas.map((a) => [a.id, t.help[a.id]] as const)} value={choice} onChoose={onChoose} />
      <div aria-live="polite" className="min-h-24">
        {choice === null ? <p className="text-xl text-muted">{t.before}</p> : <Message key={choice} good={r.gained > 0}>{r.gained ? format(t.after, { n: r.gained }) : t.same}</Message>}
        {choice !== null && <p className="mt-2 text-muted">{t.note}</p>}
      </div>
    </>
  );
}

type Repair = keyof typeof AWAY;
function Breakdown({ lang, choice, onChoose }: { lang: Lang; choice: Repair | null; onChoose: (r: Repair) => void }) {
  const t = TOUR_TEXT[lang].breakdown;
  const goal = AWAY[choice ?? "leave"];
  const [weeks, setWeeks] = useState(0);
  // The kit stays away one more week at a time, so that the room can see the turn being lost.
  useEffect(() => {
    if (weeks === goal) return;
    const timer = setTimeout(() => setWeeks(weeks + Math.sign(goal - weeks)), weeks === 0 ? 900 : 450);
    return () => clearTimeout(timer);
  }, [weeks, goal]);
  const r = breakdown(weeks);
  const all = r.served === PILOT.schools;
  return (
    <>
      <dl className="grid grid-cols-3 gap-x-4 sm:gap-x-8">
        <Figure id="served" name={t.served} value={r.served} show={(n) => `${whole(n)}/${PILOT.schools}`} tone={all ? "text-leaf" : "text-ochre"} />
        <Figure id="students" name={t.students} value={r.students} show={whole} />
        <Figure id="each" name={t.each} value={r.each} show={money} />
      </dl>
      <div data-weeks={weeks}><Timetable lang={lang} loans={r.loans} away={weeks} /></div>
      <Choices title={t.choose} options={[["leave", t.leave], ["repair", t.repair]] as const} value={choice} onChoose={onChoose} />
      <div aria-live="polite" className="min-h-16">{weeks < AWAY.repair ? <p className="text-xl text-muted">{t.start}</p> : <Message key={String(all)} good={all}>{all ? t.saved : t.lost}</Message>}</div>
    </>
  );
}

const TONE = { continue: "bg-teal", adapt: "bg-[#8a5a00]", pause: "bg-ink" } as const;
const EDGE = { met: "border-teal", notYet: "border-gold", unknown: "border-edge" } as const;
const MARK = { met: "✓", notYet: "!", unknown: "?" } as const;
type Finished = (typeof FINISHED)[number];

/** The five main indicators of the workspace. Unmeasured until a result is chosen; then each runs to its value and says whether its condition is met. */
function Indicators({ lang, data }: { lang: Lang; data: PilotData | null }) {
  const t = STRATEGY_TEXT[lang].headlines;
  const values = data ? resultsOf(data) : {};
  const status = data ? statusOf(data) : null;
  const show = (id: HeadlineId) => (n: number) => (id === "spend" ? money(n) : id === "prepTime" ? `−${whole(n)}%` : `${whole(n)}/${id === "competency" ? 3 : PILOT.schools}`);
  return (
    <section aria-labelledby="tour-five">
      <h3 id="tour-five" className="mb-2 font-sans text-lg font-bold">{TOUR_TEXT[lang].rules.five}</h3>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-4 lg:grid-cols-5">
        {HEADLINES.map((id) => {
          const v = values[id];
          const s = status?.[id];
          return (
            <li key={id} className={`border-t-[6px] pt-2 transition-colors duration-700 ${s ? EDGE[s] : "border-line"}`} data-five={id} data-status={s ?? "none"}>
              <p className="text-sm font-semibold text-leaf lg:min-h-10">{WORKSPACE_TEXT[lang].dimensions[INDICATORS[id].dimension]}</p>
              <h4 className="font-sans font-bold leading-snug lg:min-h-11">{t.items[id].name}</h4>
              <p className={`flex min-h-11 items-center ${v === undefined ? "text-lg text-muted" : "text-3xl font-bold tabular-nums"}`}>{v === undefined ? t.empty : <span><Count to={v} from={0} show={show(id)} /></span>}</p>
              <p className={`text-sm font-bold ${s === "met" ? "text-leaf" : s ? "text-ochre" : "font-normal text-muted"}`}>{s ? `${MARK[s]} ${t.status[s]}` : t.items[id].when}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Rules({ lang, choice, onChoose }: { lang: Lang; choice: Finished | null; onChoose: (n: Finished) => void }) {
  const t = TOUR_TEXT[lang].rules;
  const r = choice === null ? null : pilotResult(choice);
  const outcome = r && (r.outcome === "insufficient" ? "adapt" : r.outcome);
  return (
    <>
      <Choices title={t.choose} options={FINISHED.map((n) => [n, format(t.option, { n })] as const)} value={choice} onChoose={onChoose} />
      <Indicators lang={lang} data={r?.data ?? null} />
      {outcome ? (
        <div>
          <div key={choice} aria-live="polite" className={`on-dark anim-rise grid gap-x-10 gap-y-3 px-7 py-5 text-white sm:grid-cols-2 ${TONE[outcome]}`} data-outcome={outcome}>
            <div><p className="font-bold">{t.result}</p><p className="font-display text-4xl font-semibold leading-tight">{STRATEGY_TEXT[lang].rules.columns[outcome].name}</p></div>
            <div><p className="font-bold">{t.then}</p><p className="text-3xl font-bold leading-tight">{t.next[outcome]}</p></div>
          </div>
          <p className="mt-2 text-muted">{t.person}</p>
        </div>
      ) : <p className="text-xl text-muted">{t.waiting}</p>}
    </>
  );
}

/** One minute for decision-makers. It plays by itself, decisions included; any press hands control to the presenter. "Next" first makes the suggested decision, then goes on. */
export default function Tour({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const t = TOUR_TEXT[lang];
  const box = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const [area, setArea] = useState<AreaId | null>(null);
  const [repair, setRepair] = useState<Repair | null>(null);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [auto, setAuto] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const step = TOUR[at]!;
  const last = at === TOUR.length - 1;
  const undecided = (step.id === "gap" && area === null) || (step.id === "breakdown" && repair === null) || (step.id === "rules" && finished === null);
  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  /** Every screen starts undecided, whichever way it is reached. */
  const open = (n: number) => {
    setArea(null);
    setRepair(null);
    setFinished(null);
    setAt(n);
  };
  const next = () => {
    if (step.id === "gap" && area === null) setArea("remote");
    else if (step.id === "breakdown" && repair === null) setRepair("repair");
    else if (step.id === "rules" && finished === null) setFinished(6);
    else if (last) onClose();
    else open(at + 1);
  };
  /** What a person presses. The demonstration stops playing by itself, so that it never moves under their hand. */
  const press = (act: () => void) => {
    setAuto(false);
    act();
  };
  const forward = useRef(next);
  useEffect(() => {
    forward.current = next;
  });
  useEffect(() => {
    if (!auto) return;
    const wait = undecided ? step.wait! : step.seconds - (step.wait ?? 0);
    // The last screen stays: the presenter ends the demonstration.
    const timer = setTimeout(() => (last && !undecided ? setAuto(false) : forward.current()), wait * 1000);
    return () => clearTimeout(timer);
  }, [auto, step, undecided, last]);
  const button = "min-h-12 px-5 font-bold";
  return (
    <dialog
      ref={box}
      aria-label={t.open}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "PageDown" || e.key === "PageUp") e.preventDefault();
        if (e.key === "PageDown") press(next);
        if (e.key === "PageUp" && at > 0) press(() => open(at - 1));
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-ink"
      data-tour={step.id}
    >
      <div className="flex min-h-full flex-col">
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-6" key={step.id}>
          <div>
            <p className={`font-bold ${step.id === "real" ? "text-leaf" : "text-ochre"}`} data-tour-label>{TEACHER_TEXT[lang].government} · {t.steps[step.id].label}</p>
            <h2 className="text-[2.5rem] leading-tight">{t.steps[step.id].title}</h2>
            <p className="text-xl text-muted">{t.steps[step.id].ask}</p>
          </div>
          {step.id === "real" && <Real lang={lang} />}
          {step.id === "year" && <Year lang={lang} />}
          {step.id === "gap" && <Gap lang={lang} choice={area} onChoose={(a) => press(() => setArea(a))} />}
          {step.id === "breakdown" && <Breakdown lang={lang} choice={repair} onChoose={(x) => press(() => setRepair(x))} />}
          {step.id === "rules" && <Rules lang={lang} choice={finished} onChoose={(n) => press(() => setFinished(n))} />}
        </main>
        <div className="on-dark sticky bottom-0 bg-ink text-white">
          <div aria-hidden="true" className="h-1 bg-white/15"><div className="h-full bg-teal transition-[width] duration-500" style={{ width: `${((at + 1) / TOUR.length) * 100}%` }} /></div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-2 lg:px-12">
            <p className="min-w-40 flex-1 text-sm">{format(t.step, { n: at + 1, all: TOUR.length })} · {WORKSPACE_TEXT[lang].prototype}</p>
            <button type="button" onClick={onClose} className="min-h-11 text-sm font-semibold underline" data-tour-close>{t.close}</button>
            <button type="button" aria-pressed={auto} onClick={() => setAuto(!auto)} disabled={last && !undecided && !auto} className={`${button} border border-white/50 disabled:opacity-40`} data-tour-auto={auto}>{auto ? `❚❚ ${t.pause}` : `▶ ${t.play}`}</button>
            <button type="button" disabled={at === 0} onClick={() => press(() => open(at - 1))} className={`${button} border border-white/50 disabled:opacity-40`} data-tour-back>{t.back}</button>
            <button type="button" autoFocus onClick={() => press(next)} className={`${button} bg-white text-brand`} data-tour-next>{undecided ? t.decide : last ? t.end : `${t.next} →`}</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
