import { READINESS } from "@/lib/governance";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { VALUE_TEXT } from "@/lib/i18n/value";

/** What must be true before week 1, and whether anyone has found the money for it. */
export default function Readiness({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].ready;
  return (
    <section aria-labelledby="ready-title" id="readiness" className="scroll-mt-4" data-readiness>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h3 id="ready-title" className="font-display text-2xl font-semibold">{t.title}</h3><p className="text-lg font-bold">{format(t.count, { n: READINESS.filter((r) => r.line).length, all: READINESS.length })}</p></div>
      <p>{t.text}</p>
      <ol className="mt-3 grid gap-x-12 border-t-2 border-ink md:grid-cols-2">
        {READINESS.map((r, i) => (
          <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line py-2.5" data-ready-item={r.id}>
            <span className="font-semibold">{i + 1}. {t.items[r.id]}</span>
            <span className={`text-sm ${r.line ? "text-muted" : "font-semibold text-ochre"}`}>{r.line ? format(t.funded, { line: VALUE_TEXT[lang].pilot.lines[r.line] }) : t.open}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 font-semibold">{t.note}</p>
    </section>
  );
}
