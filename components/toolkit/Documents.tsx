import { DOMAINS, EVIDENCE, OCCASIONS, SCORES, type Evidence } from "@/lib/gsca";
import type { Lang } from "@/lib/i18n";
import { GSCA_TEXT } from "@/lib/i18n/gsca";
import { TOOLKIT_TEXT } from "@/lib/i18n/toolkit";
import { IDENTITY } from "@/lib/identity";
import { EXAMPLE_SCORES, TASK_DATA } from "@/lib/toolkit";

// The printed guide and tasks. Only scripts/toolkit.mjs draws these; no page of the website does.
const cell = "border border-[#8fa3ad] p-2 text-left align-top";
const h2 = "mt-5 mb-1.5 font-display text-xl font-semibold text-brand";
const Head = ({ title }: { title: string }) => (
  <header className="border-b-4 border-teal pb-2">
    <p className="text-sm font-bold text-leaf">{IDENTITY.brand} · MEASURE</p>
    <h1 className="font-display text-3xl font-semibold text-brand">{title}</h1>
  </header>
);
const Items = ({ items, ordered }: { items: string[]; ordered?: boolean }) =>
  ordered ? <ol className="list-decimal space-y-1 pl-5">{items.map((x) => <li key={x}>{x}</li>)}</ol> : <ul className="list-disc space-y-1 pl-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export function GuideDocument({ lang }: { lang: Lang }) {
  const t = TOOLKIT_TEXT[lang].guide;
  const g = GSCA_TEXT[lang];
  return (
    <div className="text-[0.95rem] leading-normal text-ink">
      <Head title={t.title} />
      <h2 className={h2}>{t.what}</h2>
      {t.whatText.map((x) => <p key={x} className="mb-1.5">{x}</p>)}
      <h2 className={h2}>{t.steps}</h2>
      <Items items={t.stepItems} ordered />
      <h2 className={h2}>{t.integrity}</h2>
      <Items items={t.integrityItems} />
      <h2 className={h2}>{g.rules.title}</h2>
      <Items items={g.rules.items.slice(0, 4)} />
      <h2 className={h2}>{t.privacy}</h2>
      <Items items={t.privacyItems} />
      <section className="break-before-page">
        <h2 className={`${h2} mt-0`}>{t.levels}</h2>
        <p>{t.levelsNote}</p>
        {DOMAINS.map((d, i) => (
          <section key={d} className="mt-4 break-inside-avoid">
            <h3 className="font-sans text-base font-bold">{i + 1}. {g.domains[d].name}</h3>
            <p className="mb-1.5 text-sm">{t.look}: {(EVIDENCE[d] as readonly Evidence[]).map((e) => g.evidence[e].toLowerCase()).join(", ")}.</p>
            <table className="w-full border-collapse text-sm">
              <tbody>{SCORES.map((s) => <tr key={s}><th scope="row" className={`${cell} w-10 text-center text-base`}>{s}</th><td className={cell}>{g.domains[d].levels[s]}</td></tr>)}</tbody>
            </table>
          </section>
        ))}
      </section>
    </div>
  );
}

export function TasksDocument({ lang }: { lang: Lang }) {
  const t = TOOLKIT_TEXT[lang].tasks;
  const g = GSCA_TEXT[lang];
  const prompts = DOMAINS.slice(0, 4);
  return (
    <div className="text-[0.95rem] leading-normal text-ink">
      {OCCASIONS.map((o) => {
        const s = t.settings[o];
        const data = TASK_DATA[o];
        return (
          <section key={o} className={o === "post" ? "break-before-page" : ""}>
            <Head title={s.name} />
            <p className="mt-3 whitespace-pre-wrap">{t.student}</p>
            <p className="mt-3">{s.story}</p>
            <table className="mt-3 w-full border-collapse text-center">
              <caption className="pb-1 text-left font-semibold">{t.table}</caption>
              <thead><tr className="bg-[#eef3f2]"><th scope="col" className={cell}>{t.minute}</th>{TASK_DATA.minutes.map((m) => <th key={m} scope="col" className={`${cell} text-center`}>{m}</th>)}</tr></thead>
              <tbody>{([[s.a, data.a], [s.b, data.b]] as const).map(([name, xs]) => <tr key={name}><th scope="row" className={cell}>{name}</th>{xs.map((x, i) => <td key={i} className={`${cell} text-center`}>{x.toFixed(1)}</td>)}</tr>)}</tbody>
            </table>
            <p className="mt-3 border-l-4 border-gold pl-3">{s.info}</p>
            <p className="mt-1 text-sm text-muted">{t.data}</p>
            <h2 className={h2}>{t.prompts}</h2>
            {prompts.map((d, i) => (
              <div key={d} className="mt-2 break-inside-avoid">
                <p className="font-semibold">{i + 1}. {g.domains[d].task}</p>
                {[0, 1, 2].map((n) => <div key={n} className="h-7 border-b border-[#8fa3ad]" />)}
              </div>
            ))}
            <p className="mt-3 font-semibold">5. {g.domains.collaboration.task}</p>
          </section>
        );
      })}
      <section className="break-before-page">
        <Head title={t.exampleTitle} />
        <p className="mt-3 bg-sun-soft p-3 font-semibold text-sun-ink">{t.draft}</p>
        <p className="mt-3">{t.intro} {t.time}</p>
        <p className="mt-2">{t.exampleIntro}</p>
        <table className="mt-3 w-full border-collapse text-sm">
          <thead><tr className="bg-[#eef3f2]">{t.head.map((x) => <th key={x} scope="col" className={cell}>{x}</th>)}</tr></thead>
          <tbody>{DOMAINS.map((d, i) => <tr key={d}><th scope="row" className={cell}>{g.domains[d].short}</th><td className={cell}>{t.answers[d][0]}</td><td className={`${cell} text-center text-lg font-bold`}>{EXAMPLE_SCORES[i]}</td><td className={cell}>{t.answers[d][1]}</td></tr>)}</tbody>
        </table>
        <p className="mt-3 text-lg font-bold">{t.sum}</p>
        <p className="mt-2">{t.gap}</p>
      </section>
    </div>
  );
}
