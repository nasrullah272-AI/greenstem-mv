import { format, type Lang } from "@/lib/i18n";
import { PILOT_TEXT } from "@/lib/i18n/pilot";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import type { Loan } from "@/lib/schedule";
import { PILOT } from "@/lib/value";

/** Two kits over twelve weeks. "away" is how long kit 1 is out of use after its first loan. */
export default function Timetable({ lang, loans, away = 0 }: { lang: Lang; loans: Loan[]; away?: number }) {
  const t = PILOT_TEXT[lang];
  const names = WORKSPACE_TEXT[lang].overview.areaNames;
  const cols = { gridTemplateColumns: `3.2rem repeat(${PILOT.weeks}, minmax(0, 1fr))` };
  const cell = "flex min-h-16 flex-col items-center justify-center px-0.5 text-center text-[0.62rem] font-bold leading-tight sm:text-sm";
  return (
    <div className="flex flex-col gap-3" data-timetable>
      <div aria-hidden="true" className="grid gap-1 text-center text-sm text-muted" style={cols}><span />{Array.from({ length: PILOT.weeks }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
      {[1, 2].map((kit) => {
        const made = loans.filter((l) => l.kit === kit && l.served);
        const end = Math.max(...made.map((l) => l.to));
        return (
          <div key={kit} className="grid items-stretch gap-1" style={cols}>
            <strong className="self-center">{format(t.kit, { n: kit })}</strong>
            <ul className="col-span-12 grid gap-1" style={{ gridTemplateColumns: `repeat(${PILOT.weeks}, minmax(0, 1fr))` }}>
              {made.map((l) => <li key={l.area} style={{ gridColumn: `${l.from} / ${l.to + 1}`, gridRow: 1 }} className={`${cell} bg-teal text-white`} data-loan={l.area}>{names[l.area]}<span className="sr-only">, {t.week} {l.from}–{l.to}</span></li>)}
              {kit === 1 && away > 0 && (
                <li style={{ gridColumn: `${PILOT.loanWeeks + 1} / ${Math.min(PILOT.loanWeeks + 1 + away, PILOT.weeks + 1)}`, gridRow: 1 }} className="flex min-h-16 items-center justify-center overflow-hidden border-2 border-dashed border-ochre bg-sun-soft px-0.5 text-center text-xs font-semibold leading-tight text-sun-ink" data-away>
                  <span className={away < 3 ? "sr-only" : ""}>{t.away}</span>{away < 3 && <span aria-hidden="true">✕</span>}
                </li>
              )}
              {away === 0 && end < PILOT.weeks && <li style={{ gridColumn: `${end + 1} / ${PILOT.weeks + 1}`, gridRow: 1 }} className={`${cell} border-2 border-line bg-white text-muted`} data-reserve>{STRATEGY_TEXT[lang].rotation.reserve}</li>}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
