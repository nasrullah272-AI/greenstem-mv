import type { Lang } from "@/lib/i18n";
import { PROGRAMME_TEXT } from "@/lib/i18n/programme";
import { stageName } from "@/lib/results";
import type { GivenRecord, Lesson } from "@/lib/schema";
import { Badge, Card } from "./ui";

/** Programme → curriculum → learning → programme, in one line. */
export function ProgrammeCycle({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const p = lesson.programme;
  if (!p) return null;
  const t = PROGRAMME_TEXT[lang];
  return (
    <section aria-label={t.cycle} className="border-l-[6px] border-teal bg-white px-5 py-4" data-cycle>
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 font-bold">
        {p.cycle.map((x, i) => (
          <li key={x}>
            {x}
            <span aria-hidden="true" className="ml-3 text-teal">{i < p.cycle.length - 1 ? "→" : "↺"}</span>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 text-muted">{t.differs}</p>
      <p className="mt-1 text-sm font-semibold text-ochre">{p.status}</p>
    </section>
  );
}

/** For the teacher: what the lesson takes from the programme, what to do without it, and what it gives back. */
export default function ProgrammeCard({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const p = lesson.programme;
  if (!p) return null;
  const t = PROGRAMME_TEXT[lang];
  return (
    <Card title={t.title} long>
      <div data-programme-card>
        <p className="text-lg font-semibold">{p.name}</p>
        <p className="mt-1 text-sm font-semibold text-ochre">{p.status}</p>
        <h3 className="mt-4 font-bold">{t.uses}</h3>
        <ul className="mt-1 divide-y divide-line text-sm">
          {p.uses.map((u) => (
            <li key={u.resource} className="grid gap-x-4 gap-y-0.5 py-2 print:break-inside-avoid sm:grid-cols-[12rem_1fr_1fr]">
              <span className="font-semibold">
                {u.resource} <span className="block font-normal text-muted">{t.stage}: {stageName(lesson, u.stageId)}</span>
              </span>
              <span><strong>{t.have}: </strong>{u.use}</span>
              <span><strong>{t.without}: </strong>{u.without}</span>
            </li>
          ))}
        </ul>
        <h3 className="mt-4 font-bold">{t.steps}</h3>
        <dl className="mt-1 grid gap-1 text-sm">
          {p.steps.map((s) => (
            <div key={s.step} className="grid gap-x-4 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">{s.step}</dt><dd>{s.lesson}</dd></div>
          ))}
        </dl>
        <h3 className="mt-4 font-bold">{t.outcomes}</h3>
        <dl className="mt-1 grid gap-3 text-sm sm:grid-cols-3">
          {([[t.outputs, p.outcomes.outputs], [t.learning, p.outcomes.learning], [t.environment, p.outcomes.environment]] as const).map(([k, v]) => (
            <div key={k}><dt className="font-semibold">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted">{p.reference.summary}</p>
        <p className="mt-1 text-sm text-muted">{t.reference}: {p.reference.title}, {p.reference.url} ({t.read} {p.reference.read})</p>
      </div>
    </Card>
  );
}

/** Data students interpret. Its label, such as synthetic, is always beside its title. */
export function GivenRecords({ records }: { records?: GivenRecord[] }) {
  return records?.map((r) => (
    <div key={r.title} className="mt-3 overflow-x-auto print:break-inside-avoid print:overflow-visible" data-given-record tabIndex={0} role="region" aria-label={r.title}>
      <p className="text-sm font-semibold">{r.title} <Badge tone="sample">{r.label}</Badge></p>
      <table className="mt-1 w-full min-w-[26rem] border-collapse text-sm print:min-w-0">
        <thead><tr>{r.columns.map((c) => <th key={c} scope="col" className="border border-muted p-1.5 text-left font-semibold">{c}</th>)}</tr></thead>
        <tbody>
          {r.rows.map((row) => (
            <tr key={row[0]}>{row.map((x, i) => (i === 0 ? <th key={i} scope="row" className="border border-muted p-1.5 text-left font-normal">{x}</th> : <td key={i} className="border border-muted p-1.5">{x}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  ));
}
