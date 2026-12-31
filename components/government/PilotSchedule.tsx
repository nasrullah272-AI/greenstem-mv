"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { PILOT_TEXT } from "@/lib/i18n/pilot";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { DELAY, LONGEST, schedule } from "@/lib/schedule";
import { PILOT } from "@/lib/value";
import Play from "./Play";
import Timetable from "./Timetable";
import { quiet, Reading } from "./ui";

/** Twelve weeks as a timetable. Move the breakdown and see which school loses its turn. */
export default function PilotSchedule({ lang }: { lang: Lang }) {
  const t = PILOT_TEXT[lang];
  const w = WORKSPACE_TEXT[lang];
  const [delay, setDelay] = useState<number>(DELAY.start);
  const s = schedule(delay);
  const all = s.served === PILOT.schools;
  const weeks = (n: number) => (lang === "en" && n === 1 ? "1 week" : format(t.weeks, { n }));
  const lost = (PILOT.schools - s.served) * (PILOT.pupils / PILOT.schools);
  const reading: [string, string][] = [
    [w.whatif.heads.changed, delay ? format(t.changed.some, { n: delay }).replace("1 weeks", "1 week") : t.changed.none],
    [w.whatif.heads.result, format(all ? t.result.all : t.result.some, { n: s.served, w: s.lastWeek, p: lost })],
    [w.whatif.heads.threshold, format(t.threshold, { t: LONGEST })],
    [w.whatif.heads.action, delay === 0 ? t.action.none : all ? t.action.late : t.action.missed],
  ];
  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0" data-schedule={s.served}>
      <div>
        <p className="mb-3 text-muted">{t.intro}</p>
        <p className="flex items-baseline gap-3 border-y-2 border-ink py-2"><strong className="text-4xl tabular-nums">{s.served}/{PILOT.schools}</strong><span className="text-lg font-semibold">{format(t.summary, { n: s.served, all: PILOT.schools })}</span></p>
        <div className="mt-4"><Timetable lang={lang} loans={s.loans} away={delay} /></div>
        {!all && <p className="mt-3 font-semibold text-ochre" data-missed>{t.missed}: {s.loans.filter((l) => !l.served).map((l) => `${format(t.kit, { n: l.kit })}, ${w.overview.areaNames[l.area]}`).join("; ")}</p>}
        <label htmlFor="pilot-delay" className="mt-6 flex flex-wrap items-baseline justify-between gap-2 font-semibold"><span>{t.axis}</span><output htmlFor="pilot-delay" className="text-3xl font-bold tabular-nums" data-value>{weeks(delay)}</output></label>
        <input id="pilot-delay" type="range" min={DELAY.min} max={DELAY.max} step={1} value={delay} aria-valuetext={weeks(delay)} onChange={(e) => setDelay(Number(e.target.value))} className="mt-2 h-11 w-full accent-teal" />
        <Play lang={lang} from={DELAY.min} to={DELAY.max} step={1} onChange={setDelay} />
        {delay ? <button type="button" onClick={() => setDelay(0)} className={quiet}>{w.whatif.reset}</button> : <p className="inline-flex min-h-11 items-center text-muted">{t.planned}</p>}
      </div>
      <Reading rows={reading} />
    </div>
  );
}
