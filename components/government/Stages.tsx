import { expansion, STAGES } from "@/lib/growth";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { PILOT } from "@/lib/value";

/** Steps that rise from the pilot. Each ends at a gate; only the first is proposed now. */
export default function Stages({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].stages;
  return (
    <section aria-labelledby="stages-title" data-stages>
      <h3 id="stages-title" className="font-display text-2xl font-semibold">{t.title}</h3>
      <p className="text-lg text-muted">{t.text}</p>
      <ol className="mt-4 grid gap-x-3 gap-y-5 lg:grid-cols-5 lg:items-end">
        {STAGES.map((s, i) => {
          const x = t.items[s.id];
          const need = i === 0 ? { hubs: 1, kits: PILOT.kits } : expansion(s.to);
          const last = i === STAGES.length - 1;
          return (
            <li key={s.id} data-growth-stage={s.id}>
              <p className="text-3xl font-bold tabular-nums">{x.schools}</p>
              <p className="text-lg font-bold leading-snug">{x.name}</p>
              <p className="text-sm text-muted">{format(t.need, need).replace(/^1 hubs/, "1 hub")}</p>
              <div aria-hidden="true" className={`mt-2 hidden lg:block ${i === 0 ? "bg-teal" : last ? "border-2 border-b-0 border-dashed border-edge" : "bg-[#8fb9bd]"}`} style={{ height: `${2 + i * 1.6}rem` }} />
              <div className={`border-t-4 pt-2 lg:min-h-36 ${i === 0 ? "border-teal" : last ? "border-dashed border-edge" : "border-[#8fb9bd]"}`}>
                {i === 0 && <p className="font-bold text-leaf">{t.now}</p>}
                <p className="text-sm">{x.text}</p>
                <p className="mt-1 text-sm"><strong>{t.gate}:</strong> {x.gate}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-sm text-muted">{t.note}</p>
    </section>
  );
}
