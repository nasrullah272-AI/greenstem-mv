import { statusOf, type Status } from "@/lib/decision";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { HEADLINES, resultsOf, type HeadlineId, type PilotData } from "@/lib/performance";
import { PILOT, rm } from "@/lib/value";

const MARK: Record<Status, string> = { met: "✓", notYet: "!", unknown: "?" };
const TONE: Record<Status, string> = { met: "border-teal", notYet: "border-gold", unknown: "border-edge" };

/** The five questions a programme owner asks first. With no data, each says what success would be and that it is unmeasured. */
export default function Headlines({ lang, data }: { lang: Lang; data: PilotData | null }) {
  const t = STRATEGY_TEXT[lang].headlines;
  const r = data ? resultsOf(data) : {};
  const status = data ? statusOf(data) : null;
  const show = (id: HeadlineId, v: number) => {
    if (id === "spend") return rm(v);
    if (id === "prepTime") return v < 0 ? `+${-v}%` : format(t.cut, { n: v });
    return `${v}/${id === "competency" ? 3 : PILOT.schools}`;
  };
  return (
    <section aria-labelledby="headline-title" data-headlines>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2 id="headline-title" className="text-2xl">{t.title}</h2><p className="text-sm text-muted">{t.proposed}</p></div>
      <ul className="mt-3 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
        {HEADLINES.map((id) => {
          const v = r[id];
          const s = status?.[id];
          return (
            <li key={id} className={`flex flex-col border-t-4 pt-3 ${s ? TONE[s] : "border-brand"}`} data-headline={id} data-status={s ?? "none"}>
              <h3 className="font-sans font-bold leading-snug">{t.items[id].name}</h3>
              <p className={`mt-1 ${v === undefined ? "text-lg text-muted" : "text-3xl font-bold tabular-nums"}`}>{v === undefined ? t.empty : show(id, v)}</p>
              {s && <p className="mt-0.5 text-sm font-bold"><span aria-hidden="true">{MARK[s]} </span>{t.status[s]}</p>}
              <p className="mt-1 text-sm text-muted">{t.items[id].when}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
