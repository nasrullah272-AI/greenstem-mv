import { decide } from "@/lib/decision";
import type { Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import type { PilotData } from "@/lib/performance";
import { List } from "../results/ui";

const TOP = { continue: "border-teal", adapt: "border-gold", pause: "border-ink" } as const;

/** The proposed rules, side by side. */
export default function DecisionRules({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].rules;
  return (
    <section aria-labelledby="rules-title" data-rules>
      <h3 id="rules-title" className="font-display text-2xl font-semibold">{t.title}</h3>
      <p className="text-muted">{t.note}</p>
      <div className="mt-3 grid gap-x-8 gap-y-6 md:grid-cols-3">
        {(["continue", "adapt", "pause"] as const).map((k) => (
          <div key={k} className={`border-t-[6px] pt-3 ${TOP[k]}`} data-rule-column={k}>
            <h4 className="font-sans text-xl font-bold">{t.columns[k].name}</h4>
            <p className="font-semibold text-leaf">{t.columns[k].text}</p>
            <List items={t.columns[k].items} className="mt-1" />
          </div>
        ))}
      </div>
      <p className="mt-4"><strong>{t.safety}</strong> {t.gap}</p>
    </section>
  );
}

/** What the rules say about the trial figures, with every reason. */
export function Verdict({ lang, data }: { lang: Lang; data: PilotData }) {
  const s = STRATEGY_TEXT[lang];
  const t = s.rules;
  const v = decide(data);
  const reasons = [...v.pause.map((r) => s.pause[r]), ...v.adapt.map((r) => s.adapt[r])];
  return (
    <section aria-labelledby="verdict-title" className="on-dark bg-brand p-6 text-white" data-verdict={v.outcome}>
      <h3 id="verdict-title" className="font-sans font-bold text-sun">{t.verdict}</h3>
      <p className="mt-1 font-display text-3xl font-semibold leading-tight">{t.outcomes[v.outcome]}</p>
      <div className="mt-3 grid gap-x-10 gap-y-3 md:grid-cols-2">
        {reasons.length > 0 && <div><h4 className="font-sans font-bold">{t.reasons}</h4><List items={reasons} /></div>}
        {v.missing.length > 0 && <div data-missing><h4 className="font-sans font-bold">{t.missing}</h4><p>{v.missing.map((m) => s.gaps[m]).join(" · ")}</p><p className="text-sm text-[#e4ece9]">{t.missingNote}</p></div>}
      </div>
      <p className="mt-3 text-[#e4ece9]">{t.person}</p>
    </section>
  );
}
