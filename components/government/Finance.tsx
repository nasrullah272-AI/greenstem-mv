import type { Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { PILOT, rm } from "@/lib/value";

/** Planned money as one bar up to the ceiling. The reserve is drawn hollow, because it is not planned spending. */
export default function Finance({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].money;
  const { contingency } = PILOT.budget;
  const parts = [
    { id: "base", name: t.base, value: PILOT.planned - contingency, style: "bg-teal" },
    { id: "contingency", name: t.contingency, value: contingency, style: "bg-[#8fb9bd]" },
    { id: "reserve", name: t.reserve, value: PILOT.reserve, style: "border-2 border-dashed border-ochre bg-white" },
  ];
  return (
    <section aria-labelledby="money-title" data-finance>
      <h2 id="money-title" className="text-2xl">{t.title}</h2>
      <dl className="mt-3 flex flex-wrap gap-x-10 gap-y-3">
        {[[rm(PILOT.planned), t.planned], [rm(PILOT.ceiling), t.ceiling]].map(([v, k]) => <div key={k} className="flex flex-col-reverse"><dt className="text-muted">{k}</dt><dd className="text-3xl font-bold tabular-nums">{v}</dd></div>)}
      </dl>
      <div aria-hidden="true" className="mt-3 flex h-9 gap-0.5">{parts.map((p) => <span key={p.id} className={p.style} style={{ flexGrow: p.value }} />)}</div>
      <dl className="mt-2">
        {parts.map((p) => <div key={p.id} className="flex items-center gap-3 border-b border-line py-1.5" data-money={p.id}><span aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 ${p.style}`} /><dt className="flex-1">{p.name}</dt><dd className="font-bold tabular-nums">{rm(p.value)}</dd></div>)}
        {[[t.committed, t.none], [t.actual, t.notMeasured]].map(([k, v]) => <div key={k} className="flex gap-3 border-b border-line py-1.5 pl-[1.625rem]"><dt className="flex-1">{k}</dt><dd className="font-bold">{v}</dd></div>)}
      </dl>
      <p className="mt-2 text-sm text-muted">{t.reserveNote}</p>
    </section>
  );
}
