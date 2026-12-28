"use client";

import { DOMAINS, EVIDENCE, OCCASIONS, sameScoreGroups, summarise, SYNTHETIC_RECORDS, type Direction, type Domain, type StudentRecord } from "@/lib/gsca";
import { format, type Lang } from "@/lib/i18n";
import { GSCA_TEXT } from "@/lib/i18n/gsca";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { TOOLKIT_TEXT } from "@/lib/i18n/toolkit";
import { impactInputs, MEASURES, type ImpactInputs, type Measure as MeasureId } from "@/lib/measures";
import { PARTNERS } from "@/lib/mobilise";
import DotRow, { Legend, signed } from "./DotRow";
import { useJourney } from "./JourneyState";
import { Badge, Card, List } from "./results/ui";
import Downloads from "./toolkit/Downloads";
import PaperForm from "./toolkit/PaperForm";

const plain = (n: number) => n.toFixed(1).replace(/\.0$/, "");
const ARROW: Record<Direction, string> = { improved: "▲", same: "■", declined: "▼", incomplete: "–" };

/**
 * MEASURE (SPEC 18.25): the offline toolkit. A teacher assesses on paper and keeps the scores; this page has no field
 * for one. The invented class below only shows how the Excel file works out its averages.
 */
export default function Measure({ lang }: { lang: Lang }) {
  const t = GSCA_TEXT[lang];
  const k = TOOLKIT_TEXT[lang];
  const { journey } = useJourney();
  const inputs = impactInputs(journey);
  const fold = "min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline print:hidden";
  return (
    <div className="flex flex-col gap-9">
      <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_30rem]">
        <div>
          <h1 className="text-4xl">{k.title}</h1>
          <p className="mb-5 mt-2 text-lg text-muted">{k.intro}</p>
          <Downloads lang={lang} />
        </div>
        <figure className="m-0 hidden border-t-4 border-teal bg-white p-5 sm:block" data-form-preview>
          <figcaption className="mb-3 text-sm font-bold text-muted">{k.preview}</figcaption>
          <div className="w-[41rem] [zoom:0.67]"><PaperForm lang={lang} notes={false} /></div>
        </figure>
      </div>
      <section aria-labelledby="flow-title" data-flow>
        <h2 id="flow-title" className="text-2xl">{k.flowTitle}</h2>
        <ol className="mt-3 grid gap-x-8 gap-y-4 md:grid-cols-3">
          {k.flow.map(([name, what], i) => (
            <li key={name} className="border-t-4 border-teal pt-2.5">
              <p className="text-lg font-bold">{i + 1}. {name}</p>
              <p>{what}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-muted">{k.flowNote}</p>
      </section>
      <p className="border-l-[6px] border-gold bg-sun-soft px-4 py-3 text-sun-ink" data-status>{k.status}</p>
      <div>
        <details className="border-t border-line pt-1" data-example-class>
          <summary className={fold}>{k.example}</summary>
          <p className="mb-4">{k.exampleText}</p>
          <ClassSummary lang={lang} records={SYNTHETIC_RECORDS} />
        </details>
        <details className="border-t border-line pt-1" data-more>
          <summary className={fold}>{k.method}</summary>
          <div className="flex flex-col gap-8 pt-3">
            <Tasks lang={lang} />
            <div className="grid items-start gap-4 lg:grid-cols-2">
              <Card title={t.rules.title}>
                <List items={t.rules.items} className="text-sm" />
              </Card>
              <Card title={t.pathways.title} className="min-w-0">
                <p className="mb-2 text-sm">{t.pathways.intro} {t.context.fair}</p>
                <Table name={t.pathways.title} head={t.pathways.head} rows={t.pathways.rows} />
              </Card>
            </div>
            <Measures lang={lang} inputs={inputs} />
          </div>
        </details>
      </div>
    </div>
  );
}

function Table({ name, head, rows }: { name: string; head: readonly string[]; rows: readonly (readonly string[])[] }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={name}>
      <table className="w-full min-w-[30rem] border-collapse text-sm">
        <thead>
          <tr className="text-left">
            {head.map((h) => (
              <th key={h} scope="col" className="border-b border-line p-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first}>
              <th scope="row" className="border-b border-line p-2 text-left align-top">
                {first}
              </th>
              {rest.map((x, i) => (
                <td key={i} className="border-b border-line p-2 align-top">
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClassSummary({ lang, records }: { lang: Lang; records: StudentRecord[] }) {
  const g = GSCA_TEXT[lang];
  const t = g.summary;
  const s = summarise(records);
  const same = [...new Set(OCCASIONS.flatMap((o) => sameScoreGroups(records, o)))].sort();
  return (
    <section id="summary" aria-labelledby="summary-title" className="flex scroll-mt-4 flex-col gap-4" data-summary>
      <h2 id="summary-title" className="text-2xl font-bold">
        {t.title} <Badge tone="sample">{g.label}</Badge>
      </h2>
      <p>{format(t.matched, { n: s.matched, total: s.students })}</p>
      <div className="grid items-stretch gap-4 lg:grid-cols-3">
        <Card title={t.mean}>
          {s.change === null ? (
            <p>{t.none}</p>
          ) : (
            <>
              <p className="text-lg font-semibold">
                {g.occasions.pre} {plain(s.pre!)}% → {g.occasions.post} {plain(s.post!)}%
              </p>
              <p className="mt-3 text-sm text-muted">{t.change}</p>
              <p className="text-4xl font-bold" data-change>
                {signed(s.change)}
              </p>
              <p className="font-semibold">{t.points}</p>
            </>
          )}
        </Card>
        <Card title={t.counts}>
          <ul className="flex flex-col gap-2">
            {(["improved", "same", "declined", "incomplete"] as const).map((d) => (
              <li key={d} className="flex items-center justify-between gap-3 border-b border-line pb-2 last:border-0" data-count={d}>
                <span>
                  <span aria-hidden="true" className="mr-2 inline-block w-4">
                    {ARROW[d]}
                  </span>
                  {g.directions[d]}
                </span>
                <strong className="text-xl tabular-nums">{s.counts[d]}</strong>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={t.completeness}>
          <p className="text-3xl font-bold tabular-nums">
            {s.assessed} / {s.planned}
          </p>
          <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand-soft">
            <div className="h-full rounded-full bg-teal" style={{ width: `${(s.assessed / s.planned) * 100}%` }} />
          </div>
          <p className="mt-3 text-sm">{format(t.completenessText, { done: s.assessed, all: s.planned })}</p>
        </Card>
      </div>
      {s.change !== null && (
        <Card title={`${t.domains} (${t.outOf})`}>
          <Legend lang={lang} />
          <div className="flex flex-col gap-3">
            {DOMAINS.map((d) => (
              <DotRow key={d} name={g.domains[d].name} pre={s.domains[d].pre} post={s.domains[d].post} text={g.occasions} missing={g.states.missing} />
            ))}
          </div>
        </Card>
      )}
      {same.length > 0 && (
        <p role="status" className="rounded-lg bg-sun-soft p-3 text-sm font-semibold text-sun-ink" data-same>
          {format(t.same, { groups: same.join(", ") })}
        </p>
      )}
      <p className="rounded-lg border border-line bg-white p-3 text-sm">{t.caution}</p>
    </section>
  );
}

function Tasks({ lang }: { lang: Lang }) {
  const g = GSCA_TEXT[lang];
  const t = g.tasks;
  const evidence = (d: Domain) => EVIDENCE[d].map((e) => g.evidence[e]).join(", ");
  return (
    <section id="tasks" aria-labelledby="tasks-title" className="flex scroll-mt-4 flex-col gap-3" data-tasks>
      <h2 id="tasks-title" className="text-2xl font-bold">
        {t.title}
      </h2>
      <p>{t.intro}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {OCCASIONS.map((o) => (
          <Card key={o} title={t.settings[o].name}>
            <p className="text-sm">{t.settings[o].text}</p>
          </Card>
        ))}
      </div>
      <Card title={t.prompts} className="min-w-0">
        <Table name={t.prompts} head={t.head} rows={DOMAINS.map((d) => [g.domains[d].name, g.domains[d].task, evidence(d)])} />
        <p className="mt-3 text-sm">{t.same}</p>
        <p className="mt-1 text-sm font-semibold">{t.data}</p>
      </Card>
    </section>
  );
}

function Measures({ lang, inputs }: { lang: Lang; inputs: ImpactInputs }) {
  const t = GSCA_TEXT[lang].measures;
  const names = MOBILISE_TEXT[lang].needs.items;
  const partner = PARTNERS.find((p) => p.id === inputs.partnerId);
  const known: Partial<Record<MeasureId, string>> = inputs.students === null ? {} : {
    equipment: inputs.specialistRequested.length ? format(t.known.equipment, { items: inputs.specialistRequested.map((i) => names[i]).join(", ") }) : t.known.equipmentNone,
    partners: partner ? format(t.known.partner, { name: partner.name[lang] }) : t.known.partnerNone,
    ...(inputs.gsca ? { costCompetent: format(t.known.criterion, inputs.gsca.criterion) } : {}),
  };
  return (
    <section id="measures" aria-labelledby="measures-title" className="flex scroll-mt-4 flex-col gap-3" data-measures>
      <h2 id="measures-title" className="text-2xl font-bold">
        {t.title}
      </h2>
      <p>{t.intro}</p>
      <Card className="min-w-0">
        <Table name={t.title} head={t.head} rows={MEASURES.map((m) => [t.items[m].name, t.items[m].how, known[m] ? `${known[m]}. ${t.notMeasured}.` : `${t.notMeasured}.`])} />
        <p className="mt-3 text-sm">{t.criterion}</p>
        <p className="mt-1 text-sm font-semibold">{t.claim}</p>
      </Card>
    </section>
  );
}
