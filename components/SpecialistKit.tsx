"use client";

import { format, type Lang } from "@/lib/i18n";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { SPECIALIST_TEXT } from "@/lib/i18n/specialist";
import { ownedOf } from "@/lib/readiness";
import { INSTRUMENTS, LEVEL, PROFILES, type Instrument } from "@/lib/specialist";
import { useJourney } from "./JourneyState";
import { InstrumentPhoto } from "./Photo";
import { Badge } from "./results/ui";

/** Yes or no for one instrument. Leaving it blank means "not checked", never "no". */
export function OwnedQuestion({ lang, item }: { lang: Lang; item: Instrument }) {
  const t = SPECIALIST_TEXT[lang].kit;
  const { journey, setAnswers } = useJourney();
  const a = journey.answers;
  const now = ownedOf(a, item);
  const set = (v: "yes" | "no") => setAnswers(item === "sensors" ? { ...a, sensors: v } : { ...a, instruments: { ...a.instruments, [item]: v } });
  return (
    <fieldset className="text-sm" data-owned={item} data-now={now}>
      <legend className="font-semibold">{format(t.owned.question, { item: t.instruments[item].name.toLowerCase() })}</legend>
      <div className="flex flex-wrap items-center gap-x-5">
        {(["yes", "no"] as const).map((v) => (
          <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" name={`owned-${item}`} value={v} checked={now === v} onChange={() => set(v)} className="h-4 w-4 accent-brand" />
            {t.owned[v]}
          </label>
        ))}
        {now === "unknown" && <span className="font-semibold text-ochre">{t.owned.unknown}</span>}
      </div>
    </fieldset>
  );
}

/** The flagship kit: a question first, then the instrument it needs, then whether the school has one. */
export default function SpecialistKit({ lang }: { lang: Lang }) {
  const t = SPECIALIST_TEXT[lang];
  const k = t.kit;
  const { journey, setAnswers } = useJourney();
  const a = journey.answers;
  const chosen = a.investigations ?? [];
  const toggle = (i: Instrument) => setAnswers({ ...a, investigations: chosen.includes(i) ? chosen.filter((x) => x !== i) : INSTRUMENTS.filter((x) => x === i || chosen.includes(x)) });
  return (
    <section id="kit" aria-labelledby="kit-title" className="flex scroll-mt-4 flex-col gap-4 print:hidden" data-kit>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-leaf">{k.eyebrow}</p>
        <h2 id="kit-title" className="mt-1 text-3xl font-bold">
          {k.title}
        </h2>
        <p className="mt-2 max-w-3xl text-lg text-muted">{k.intro}</p>
        <p className="mt-2 max-w-3xl font-semibold">{k.core}</p>
        <p className="mt-2 text-sm text-muted">{k.photos}</p>
      </div>
      <fieldset>
        <legend className="mb-3 text-xl font-bold">{k.pick}</legend>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {INSTRUMENTS.map((i) => {
            const w = k.instruments[i];
            const on = chosen.includes(i);
            const owned = ownedOf(a, i);
            return (
              <li key={i} className={`flex flex-col gap-3 rounded-lg border bg-white p-4 ${on ? "border-2 border-teal" : "border-line"}`} data-instrument={i} data-on={on}>
                <div className="flex items-start gap-3">
                  <InstrumentPhoto lang={lang} name={i} />
                  <div>
                    <p className="font-bold leading-snug">{w.question}</p>
                    <p className="mt-1 text-sm text-muted">{w.name}</p>
                  </div>
                </div>
                <p className="text-sm">
                  <strong>{k.enables}:</strong> {w.enables}
                </p>
                <p className="text-sm">
                  <strong>{k.limit}:</strong> {w.limit}
                </p>
                <div className="mt-auto flex flex-col gap-2">
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold text-brand">
                    <input type="checkbox" checked={on} onChange={() => toggle(i)} className="h-5 w-5 accent-brand" />
                    {k.choose}
                  </label>
                  {on && (
                    <p className="flex flex-wrap gap-2">
                      <Badge tone={owned === "yes" ? "brand" : "sample"}>{k.status[owned]}</Badge>
                      <Badge>
                        {k.level}: {MOBILISE_TEXT[lang].needs.tiers[LEVEL[i]].split(" ·")[0]}
                      </Badge>
                    </p>
                  )}
                  {on && <OwnedQuestion lang={lang} item={i} />}
                </div>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {chosen.length > 0 && <p className="rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">{k.time}</p>}
    </section>
  );
}

/** Why an item takes its route: the builder's judgement in plain words. */
export function Factors({ lang, item }: { lang: Lang; item: keyof typeof PROFILES }) {
  const f = SPECIALIST_TEXT[lang].factors;
  const p = PROFILES[item];
  return (
    <p className="text-xs text-muted" data-factors>
      <strong>{f.title}:</strong> {[f.use[p.use], f.cost[p.cost], p.portable ? f.portable.yes : f.portable.no, f.upkeep[p.upkeep], f.safety[p.safety]].join(" · ")}
    </p>
  );
}
