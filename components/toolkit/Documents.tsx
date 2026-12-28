import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { IDENTITY } from "@/lib/identity";
import { SELECTED, TASK_DATA } from "@/lib/pbd";
import IntegratedRubric from "./IntegratedRubric";

// The three printed documents. Only scripts/toolkit.mjs draws these; no page of the website does.
const cell = "border border-[#8fa3ad] p-2 text-left align-top";
const h2 = "mt-4 mb-1.5 font-display text-xl font-semibold text-brand";
const body = "text-[0.95rem] leading-normal text-ink";
const Head = ({ title, note }: { title: string; note?: string }) => (
  <header className="border-b-4 border-teal pb-2">
    <p className="flex justify-between text-sm font-bold text-leaf"><span>{IDENTITY.brand} · MEASURE · PBD–ESD Toolkit</span>{note && <span className="text-ochre">{note}</span>}</p>
    <h1 className="font-display text-3xl font-semibold text-brand">{title}</h1>
  </header>
);
const Items = ({ items, ordered }: { items: string[]; ordered?: boolean }) => {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className={`${ordered ? "list-decimal" : "list-disc"} space-y-1 pl-5`}>{items.map((x) => <li key={x}>{x}</li>)}</Tag>;
};
const Block = ({ title, children }: { title: string; children: ReactNode }) => <section className="break-inside-avoid"><h2 className={h2}>{title}</h2>{children}</section>;
const Draft = ({ lang }: { lang: Lang }) => <p className="mt-3 bg-sun-soft p-2.5 text-sm font-semibold text-sun-ink">{PBD_TEXT[lang].draft}</p>;
const Rubric = ({ lang }: { lang: Lang }) => {
  const t = PBD_TEXT[lang].rubric;
  return (
    <Block title={t.title}>
      <IntegratedRubric lang={lang} />
      <p className="mt-2">{t.read}</p>
      <p className="mt-1 text-sm font-semibold text-ochre">{t.status}</p>
    </Block>
  );
};
const Grid = ({ head, rows }: { head: readonly string[]; rows: readonly (readonly string[])[] }) => (
  <table className="w-[99.7%] border-collapse text-sm">
    <thead><tr className="bg-[#eef3f2]">{head.map((x) => <th key={x} scope="col" className={cell}>{x}</th>)}</tr></thead>
    <tbody>{rows.map(([first, ...rest]) => <tr key={first} className="break-inside-avoid"><th scope="row" className={`${cell} w-[20%]`}>{first}</th>{rest.map((x, i) => <td key={i} className={cell}>{x}</td>)}</tr>)}</tbody>
  </table>
);

export function GuideDocument({ lang }: { lang: Lang }) {
  const w = PBD_TEXT[lang];
  const t = w.guide;
  return (
    <div className={body}>
      <Head title={t.title} />
      <p className="mt-2 text-lg font-semibold">{w.message}</p>
      <Block title={t.idea}>{t.ideaText.map((x) => <p key={x} className="mb-1.5">{x}</p>)}</Block>
      <Block title={t.how}><Items items={t.howItems} ordered /></Block>
      <Block title={t.standards}>
        <p className="mb-1">{t.standardsText}</p>
        <Items items={t.standardsItems} />
        <p className="mt-1.5 text-sm text-muted">{t.standardsNote}</p>
      </Block>
      <Block title={t.pick}>
        <p className="mb-1.5">{t.pickText}</p>
        <Items items={SELECTED.map((c) => `${w.competencies[c]}: ${w.criteria[c].look}`)} />
        <p className="mt-1.5 text-sm text-muted">{w.unesco}</p>
      </Block>
      <Block title={t.not}><Items items={t.notItems} /></Block>
      <Draft lang={lang} />
      <div className="break-before-page">
        <Rubric lang={lang} />
        <Block title={t.use}><Items items={t.useItems} ordered /></Block>
        <Block title={t.compare}><Items items={t.compareItems} /></Block>
        <Block title={t.next}><Items items={t.nextItems} /></Block>
      </div>
    </div>
  );
}

function StudentTask({ lang, when }: { lang: Lang; when: "before" | "after" }) {
  const t = PBD_TEXT[lang].instruments;
  const s = t[when];
  const data = TASK_DATA[when];
  return (
    <section className={when === "after" ? "break-before-page" : ""}>
      <Head title={s.name} />
      <p className="mt-2.5 whitespace-pre-wrap text-sm">{t.student}</p>
      <p className="mt-2.5">{s.story}</p>
      <table className="mt-2 w-[99.7%] border-collapse">
        <caption className="pb-1 text-left font-semibold">{t.table}</caption>
        <thead><tr className="bg-[#eef3f2]"><th scope="col" className={cell}>{t.minute}</th>{TASK_DATA.minutes.map((m) => <th key={m} scope="col" className={cell}>{m}</th>)}</tr></thead>
        <tbody>{(["control", "roof", "shade"] as const).map((m) => <tr key={m}><th scope="row" className={cell}>{s.models[m]}</th>{data[m].map((x, i) => <td key={i} className={cell}>{x.toFixed(1)}</td>)}</tr>)}</tbody>
      </table>
      <ul className="mt-2 list-disc pl-5">{s.info.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="mt-1 text-sm text-muted">{t.invented}</p>
      <h2 className={`${h2} mt-3`}>{t.answer}</h2>
      {s.questions.map((q, i) => (
        <div key={q} className="mt-2 break-inside-avoid">
          <p className="font-semibold">{i + 1}. {q}</p>
          {Array.from({ length: i === 3 ? 5 : 3 }, (_, n) => <div key={n} className="h-7 border-b border-[#8fa3ad]" />)}
        </div>
      ))}
    </section>
  );
}

export function InstrumentsDocument({ lang }: { lang: Lang }) {
  const w = PBD_TEXT[lang];
  const t = w.instruments;
  return (
    <div className={body}>
      <Head title={t.title} note={t.teacherOnly} />
      <p className="mt-2">{t.about}</p>
      <ul className="mt-2 grid grid-cols-2 gap-x-6">{t.choose.map(([k, v]) => <li key={k} className="border-t border-[#8fa3ad] py-1.5"><strong>{k}</strong>: {v}</li>)}</ul>
      <Block title={t.marking}>
        <Grid head={t.markingHead} rows={t.marks} />
        <p className="mt-2 font-semibold">{t.markingNote}</p>
      </Block>
      <Rubric lang={lang} />
      <Draft lang={lang} />
      <div className="break-before-page">
        <Head title={t.other} note={t.teacherOnly} />
        {([[t.oral, t.oralItems], [t.observe, t.observeItems], [t.experiment, t.experimentItems], [t.project, t.projectItems], [t.reflect, t.reflectItems]] as const).map(([k, v]) => <Block key={k} title={k}><Items items={v} /></Block>)}
      </div>
      <div className="break-before-page"><StudentTask lang={lang} when="before" /></div>
      <StudentTask lang={lang} when="after" />
    </div>
  );
}

export function EvidenceDocument({ lang }: { lang: Lang }) {
  const w = PBD_TEXT[lang];
  const t = w.evidence;
  return (
    <div className={body}>
      <Head title={t.title} />
      <p className="mt-2">{t.intro}</p>
      <h2 className={h2}>{t.question}</h2>
      <div className="grid grid-cols-[2fr_3fr] gap-4">
        {([[t.before, t.beforeText], [t.after, t.afterText]] as const).map(([k, v]) => <div key={k} className="border-t-4 border-teal pt-2"><p className="font-bold">{k}</p><p className="font-display text-lg leading-snug">{v}</p></div>)}
      </div>
      <p className="mt-2 text-sm text-muted">{w.illustrative}</p>
      <Block title={t.why}><dl>{t.whyItems.map(([k, v]) => <div key={k} className="grid grid-cols-[13rem_1fr] gap-4 border-t border-[#c3ced4] py-1.5"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}</dl></Block>
      <Block title={t.support}><Items items={t.supportText} /></Block>
      <Block title={t.where}><Grid head={t.whereHead} rows={t.whereRows} /></Block>
      <div className="mt-8 break-inside-avoid border-t-4 border-teal pt-2">
        <h2 className="font-display text-2xl font-semibold text-brand">{t.programme}</h2>
        <p className="mt-2">{t.programmeText}</p>
        <ul className="mt-3 text-lg font-bold">{t.sum.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="mt-2">{t.sumNote}</p>
        <h2 className={h2}>{w.roles.evaluator}</h2>
        <Items items={w.roles.evaluatorItems} />
        <p className="mt-2 font-semibold">{w.roles.note}</p>
        <h2 className={h2}>{w.guide.pick}</h2>
        <Items items={SELECTED.map((c) => `${w.competencies[c]}: ${w.criteria[c].agreed}`)} />
        <Draft lang={lang} />
        <p className="mt-3 text-sm text-muted">{w.unesco}</p>
      </div>
    </div>
  );
}
