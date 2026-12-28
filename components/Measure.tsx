"use client";

import Link from "next/link";
import { useState } from "react";
import { DOMAINS, EVIDENCE, OCCASIONS, resultOf, changeOf, directionOf, sameScoreGroups, summarise, SYNTHETIC_RECORDS, type Direction, type Domain, type StudentRecord } from "@/lib/gsca";
import { format, type Lang } from "@/lib/i18n";
import { GSCA_TEXT } from "@/lib/i18n/gsca";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { COOL_SCHOOL_JOURNEY, readinessOf } from "@/lib/journey";
import { impactInputs, MEASURES, type ImpactInputs, type Measure as MeasureId } from "@/lib/measures";
import { PARTNERS } from "@/lib/mobilise";
import { useJourney } from "./JourneyState";
import Photo from "./Photo";
import { Badge, Card, List } from "./results/ui";
import StudentAssessment from "./StudentAssessment";
import DotRow, { Legend, signed } from "./DotRow";

const primary = "inline-flex min-h-12 items-center rounded-lg bg-teal px-5 py-2.5 font-bold text-white hover:bg-teal-deep";
const plain = (n: number) => n.toFixed(1).replace(/\.0$/, "");
const ARROW: Record<Direction, string> = { improved: "▲", same: "■", declined: "▼", incomplete: "–" };

/** Stage 7 (T18): what each student could show, before and after. Invented records, nothing sent or stored. */
export default function Measure({ lang }: { lang: Lang }) {
  const t = GSCA_TEXT[lang];
  const { journey, setGsca, start } = useJourney();
  const [selected, setSelected] = useState("S-01");
  const inputs = impactInputs(journey);
  const ready = readinessOf(journey)?.arrangement != null;
  const records = journey.gsca;
  const student = records.find((r) => r.id === selected) ?? records[0];

  return (
    <div className="flex flex-col gap-8">
      <div className="grid items-center gap-x-10 gap-y-5 lg:grid-cols-[1fr_20rem]">
        <div>
          <h1 className="text-4xl font-bold">{t.title}</h1>
          <p className="mt-2 max-w-3xl text-lg text-muted">{t.intro}</p>
        </div>
        <Photo lang={lang} id="measure-2" className="hidden max-w-md sm:block" />
      </div>
      <div role="note" className="flex flex-col gap-2 rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sun-ink">
        <p className="flex items-start gap-3">
          <span className="shrink-0 rounded bg-sun px-2 py-0.5 text-xs font-bold text-ink">{t.label}</span>
          <span className="font-semibold">{t.synthetic}</span>
        </p>
        <p className="text-sm">{t.status}</p>
      </div>

      {!ready || !student ? (
        <section className="rounded-lg border-[1.5px] border-[#7fb5b9] bg-white p-6" data-start>
          <h2 className="text-2xl font-bold">{t.start.title}</h2>
          <p className="mt-2 max-w-3xl text-muted">{t.start.text}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {ready ? (
              <button type="button" onClick={() => setGsca(SYNTHETIC_RECORDS)} className={primary} data-load>
                {t.start.load}
              </button>
            ) : (
              <button type="button" onClick={() => start(COOL_SCHOOL_JOURNEY)} className={primary} data-example>
                {MOBILISE_TEXT[lang].start.example}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          <Context lang={lang} inputs={inputs} />
          <nav aria-label={t.title} className="flex flex-wrap gap-x-6 print:hidden">
            {(["summary", "student"] as const).map((id) => (
              <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
                {t.jump[id]}
              </a>
            ))}
          </nav>
          <ClassSummary lang={lang} records={records} />
          <section id="student" className="grid scroll-mt-4 items-start gap-4 lg:grid-cols-[23rem_1fr]">
            <StudentTable lang={lang} records={records} selected={student.id} onSelect={setSelected} onReset={() => setGsca(SYNTHETIC_RECORDS)} />
            <StudentAssessment key={student.id} lang={lang} record={student} records={records} onChange={setGsca} />
          </section>
        </>
      )}
      {/* The method, in full. A teacher opens it when it is needed. */}
      <details className="border-t border-line pt-1" data-more>
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline print:hidden">{TEACHER_TEXT[lang].more}</summary>
        <div className="flex flex-col gap-8 pt-3">
      <Tasks lang={lang} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title={t.rules.title}>
          <List items={t.rules.items} className="text-sm" />
        </Card>
        <Card title={t.pathways.title} className="min-w-0">
          <p className="mb-2 text-sm">{t.pathways.intro}</p>
          <Table name={t.pathways.title} head={t.pathways.head} rows={t.pathways.rows} />
        </Card>
      </div>
      <Measures lang={lang} inputs={inputs} />
        </div>
      </details>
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

/** Everything here was chosen at an earlier stage. */
function Context({ lang, inputs }: { lang: Lang; inputs: ImpactInputs }) {
  const t = GSCA_TEXT[lang].context;
  const j = JOURNEY_TEXT[lang];
  const names = MOBILISE_TEXT[lang].needs.items;
  const partner = PARTNERS.find((p) => p.id === inputs.partnerId);
  const items: [string, string][] = [
    [t.lesson, t.lessonName],
    [t.pathway, j.recommendations.pathway.options[inputs.pathway!]!],
    [t.equipment, inputs.specialistWanted.length ? inputs.specialistWanted.map((i) => names[i]).join(", ") : t.basic],
    [t.partner, partner ? `${partner.name[lang]} · ${MOBILISE_TEXT[lang].connect.arrangements[partner.arrangement].name}` : t.none],
  ];
  return (
    <section aria-labelledby="context-title" className="rounded-lg border-[1.5px] border-[#7fb5b9] bg-white p-5" data-context>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="context-title" className="font-sans text-sm font-bold uppercase tracking-wide text-leaf">
          {t.title}
        </h2>
        <Link href={lang === "en" ? "/kit?lang=en" : "/kit"} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
          {t.change}
        </Link>
      </div>
      <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold text-muted">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm">{t.fair}</p>
    </section>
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

function StudentTable({ lang, records, selected, onSelect, onReset }: { lang: Lang; records: StudentRecord[]; selected: string; onSelect: (id: string) => void; onReset: () => void }) {
  const g = GSCA_TEXT[lang];
  const t = g.table;
  const cell = (r: StudentRecord, o: "pre" | "post") => {
    const p = resultOf(r[o]).percent;
    return p === null ? "–" : `${plain(p)}%`;
  };
  return (
    <Card title={t.title} className="min-w-0">
      <p className="mb-2 text-sm text-muted">{t.hint}</p>
      <table className="w-full border-collapse text-sm tabular-nums" data-students>
        <thead>
          <tr className="text-left">
            <th scope="col" className="border-b border-line py-2">{t.student}</th>
            <th scope="col" className="border-b border-line py-2 pl-2 text-right">{g.occasions.pre}</th>
            <th scope="col" className="border-b border-line py-2 pl-2 text-right">{g.occasions.post}</th>
            <th scope="col" className="border-b border-line py-2 pl-2 text-right">±</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => {
            const d = directionOf(r);
            const c = changeOf(r);
            return (
              <tr key={r.id} className={r.id === selected ? "bg-brand-soft" : ""} data-student={r.id} data-direction={d}>
                <th scope="row" className="border-b border-line text-left">
                  <button type="button" aria-pressed={r.id === selected} onClick={() => onSelect(r.id)} className="min-h-11 px-1 font-bold text-leaf underline">
                    {r.id}
                    <span className="sr-only"> {t.open}</span>
                  </button>
                  <span className="text-xs font-normal text-muted">
                    {" "}
                    {t.group} {r.group}
                  </span>
                </th>
                <td className="border-b border-line text-right">{cell(r, "pre")}</td>
                <td className="border-b border-line text-right">{cell(r, "post")}</td>
                <td className="border-b border-line pr-1 text-right font-semibold">
                  <span aria-hidden="true">{ARROW[d]} </span>
                  <span className="sr-only">{g.directions[d]} </span>
                  {c === null ? <span className="text-xs font-normal">{t.incomplete}</span> : signed(c)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <button type="button" onClick={onReset} className="mt-3 min-h-11 font-semibold text-leaf underline print:hidden" data-reset>
        {t.reset}
      </button>
    </Card>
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
