import { READINESS } from "@/lib/governance";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { Unchecked } from "./ui";

/** What must be true before week 1, in two lists: what nobody has paid for yet, and what the budget already holds. */
export default function Readiness({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].ready;
  const open = READINESS.filter((r) => !r.line);
  const funded = READINESS.filter((r) => r.line);
  const head = "flex justify-between gap-4 border-b-2 border-ink pb-2 text-lg font-bold";
  return (
    <section aria-labelledby="ready-title" id="readiness" className="scroll-mt-4" data-readiness>
      <h3 id="ready-title" className="font-display text-2xl font-semibold">{t.title}</h3>
      <p>{format(t.count, { n: 0, all: READINESS.length })}. {t.text}</p>
      <div className="mt-4 grid items-start gap-x-12 gap-y-8 md:grid-cols-2">
        <div className="bg-white p-5" data-ready-group="open">
          <h4 className={`${head} font-sans text-ochre`}><span>{t.open}</span><span>{open.length}</span></h4>
          <ul>{open.map((r) => <Unchecked key={r.id} id={r.id}>{t.items[r.id]}</Unchecked>)}</ul>
          <p className="mt-3 font-semibold">{t.note}</p>
        </div>
        <div className="bg-white p-5" data-ready-group="funded">
          <h4 className={`${head} font-sans text-leaf`}><span>{t.funded}</span><span>{funded.length}</span></h4>
          <ul>
            {funded.map((r) => (
              <Unchecked key={r.id} id={r.id}>
                <span>{t.items[r.id]}<span className="block text-sm font-normal text-muted">{t.line}: {VALUE_TEXT[lang].pilot.lines[r.line!]}</span></span>
              </Unchecked>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
