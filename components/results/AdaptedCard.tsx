import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { Enrichment } from "@/lib/schema";
import { Card, List } from "./ui";

/** The separate session for a visit, in the teaching guide on screen and on paper. */
export function EnrichmentCard({ x, lang }: { x: Enrichment; lang: Lang }) {
  const t = PLAN_TEXT[lang].final;
  return (
    <Card title={`LocalConnect · ${t.enrichment}`}>
      <div data-enrichment>
        <p className="text-lg font-semibold">{x.title}</p>
        <p className="font-semibold text-ochre">{x.time}</p>
        <div className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-3">
          {([[t.before, x.before], [t.during, x.during], [t.after, x.after]] as const).map(([k, v]) => <div key={k}><h3 className="font-bold">{k}</h3><List items={v} className="text-sm" /></div>)}
        </div>
        <p className="mt-3 text-sm"><strong>{t.instead}:</strong> {x.instead}</p>
      </div>
    </Card>
  );
}
