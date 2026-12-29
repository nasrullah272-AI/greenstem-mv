"use client";

import Link from "next/link";
import { useState } from "react";
import { directItems, KITS, RECOMMENDED, type Having, type Kit } from "@/lib/adapt";
import { format, type Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { BORROW_TEXT } from "@/lib/i18n/borrow";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { useJourney } from "../JourneyState";
import { useLessonState } from "../LessonState";
import { InstrumentPhoto } from "../Photo";
import { usePlan } from "../usePlan";
import { copyText } from "./ConnectPanel";
import ServiceHead from "./ServiceHead";

const brand = "font-display text-4xl font-semibold text-leaf";

/**
 * ACCESS: the plan's activities decide what to suggest; the teacher decides what to use. School equipment comes first.
 * Nothing here is a condition for teaching, and nothing is booked.
 */
export default function AccessStart({ lang }: { lang: Lang }) {
  const t = PLAN_TEXT[lang];
  const a = t.access;
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const { picks } = plan.choices;
  // With no plan, and for the prepared investigation, the list is the short one with a purpose for each item.
  const items = directItems(plan.free || plan.supported ? null : current!.lesson, lang);
  const heat = plan.free || plan.topicId === "f2-haba-suhu";
  const setDirect = (key: string, how: Having) => {
    const next = { ...picks.direct };
    if (how === "have") delete next[key];
    else next[key] = how;
    plan.pick({ direct: next });
  };
  const setKit = (k: Kit, how: "borrow" | "own" | null) => {
    const next = { ...picks.kits };
    if (how) next[k] = how;
    else delete next[k];
    plan.pick({ kits: next });
  };
  const looseReady = !plan.free && (Object.keys(plan.loose.picks.kits).length > 0 || plan.loose.picks.connect !== null) && Object.keys(picks.kits).length === 0 && picks.connect === null;
  return (
    <div className="flex flex-col gap-9" data-access>
      <ServiceHead lang={lang} pillar="access" brand="KitDirect & KitShare" note={a.note} free={plan.kind ? t.exploring : a.free} />
      {looseReady && <button type="button" onClick={plan.carry} className="min-h-12 w-fit border-2 border-brand px-5 font-bold text-brand hover:bg-brand-soft" data-carry-picks>{t.carry}</button>}
      <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-2">
        <section aria-labelledby="kitdirect" data-kitdirect>
          <h2 id="kitdirect" className={brand}>KitDirect</h2>
          <p className="text-lg">{TEACHER_TEXT[lang].access.direct}</p>
          <ul className="mt-3 border-t-2 border-ink">
            {items.map((x) => {
              const how = picks.direct[x.key] ?? "have";
              const options: Having[] = ["have", "need", ...(x.instead ? ["instead" as const] : []), ...(x.essential ? [] : ["skip" as const])];
              return (
                <li key={x.key} className="grid grid-cols-[1fr_9.5rem] items-center gap-x-4 border-b border-line py-2" data-own={x.key} data-having={how}>
                  <span>
                    <strong className="block leading-snug">{x.name}</strong>
                    {x.purpose && <span className="block text-sm text-muted">{x.purpose}{x.activity && ` · ${x.activity}`}</span>}
                    {how === "instead" && <span className="block font-semibold text-ochre" data-instead>{x.instead}</span>}
                  </span>
                  <select aria-label={`${a.status}: ${x.name}`} value={how} onChange={(e) => setDirect(x.key, e.target.value as Having)} className={`min-h-11 w-full border-[1.5px] bg-white px-2 font-semibold ${how === "have" ? "border-edge" : "border-ochre text-ochre"}`}>
                    {options.map((o) => <option key={o} value={o}>{a.have[o]}</option>)}
                  </select>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="kitshare" data-kitshare>
          <h2 id="kitshare" className={brand}>KitShare</h2>
          <p className="text-lg">{TEACHER_TEXT[lang].access.share}</p>
          {!heat && <p className="mt-3 border-l-[6px] border-line bg-white px-4 py-3" data-no-kit>{a.none}</p>}
          {heat ? (
            <>
              <ul className="mt-3 border-t-2 border-ink">{RECOMMENDED.map((k) => <KitRow key={k} lang={lang} kit={k} recommended how={picks.kits[k] ?? null} onChange={(h) => setKit(k, h)} />)}</ul>
              <More title={a.more}><ul>{KITS.filter((k) => !RECOMMENDED.includes(k)).map((k) => <KitRow key={k} lang={lang} kit={k} how={picks.kits[k] ?? null} onChange={(h) => setKit(k, h)} />)}</ul></More>
            </>
          ) : (
            <More title={a.other}><ul>{KITS.map((k) => <KitRow key={k} lang={lang} kit={k} how={picks.kits[k] ?? null} onChange={(h) => setKit(k, h)} />)}</ul></More>
          )}
          <Request lang={lang} />
          <p className="mt-2 text-sm font-semibold text-ochre">{TEACHER_TEXT[lang].access.shareNote}</p>
        </section>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-ink pt-5">
        <Link href={plan.to("/connect")} className="inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-next-stage>{a.next}</Link>
        <Link href={plan.free && !plan.kind ? plan.to("/plan") : plan.href} className="inline-flex min-h-12 items-center text-lg font-semibold text-leaf underline" data-skip-connect>{plan.kind ? a.skip : t.connect.planFirst}</Link>
      </div>
    </div>
  );
}

const More = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details className="border-b border-line" data-more-kits>
    <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-leaf underline">{title}</summary>
    {children}
  </details>
);

function KitRow({ lang, kit, how, recommended = false, onChange }: { lang: Lang; kit: Kit; how: "borrow" | "own" | null; recommended?: boolean; onChange: (how: "borrow" | "own" | null) => void }) {
  const a = PLAN_TEXT[lang].access;
  const k = ADAPT_TEXT[lang].kits[kit];
  const name = MOBILISE_TEXT[lang].needs.items[kit];
  return (
    <li className={`border-b border-line py-3 ${how ? "bg-brand-soft" : ""}`} data-kit={kit} data-chosen={how ?? "no"}>
      <div className="flex gap-4 px-1">
        <InstrumentPhoto lang={lang} name={kit} className="h-fit w-24" />
        <div className="flex-1">
          <p className="text-lg font-bold leading-snug">{name} {recommended && <span className="ml-1 text-sm text-leaf">✓ {a.recommended}</span>}</p>
          <p className="text-sm">{k.purpose} <span className="text-muted">{k.activity}.</span></p>
          {!recommended && kit === "anemometer" && <p className="text-sm font-semibold text-ochre">{ADAPT_TEXT[lang].notNeeded}</p>}
          <div role="group" aria-label={name} className="mt-2 flex flex-wrap gap-1.5">
            {([["borrow", a.borrow], ["own", a.own], [null, a.no]] as const).map(([v, label]) => (
              <button key={label} type="button" aria-pressed={how === v} onClick={() => onChange(v)} className={`min-h-11 border-[1.5px] px-3.5 font-semibold ${how === v ? "border-brand bg-brand text-white" : "border-edge bg-white hover:border-brand"}`} data-kit-choice={v ?? "no"}>{label}</button>
            ))}
          </div>
          <details className="mt-1 text-sm">
            <summary className="min-h-11 cursor-pointer py-2.5 text-leaf underline">{a.limit}</summary>
            <p>{k.limit}</p>
            <p className="mt-1 pb-1"><strong>{a.without}:</strong> {k.instead}</p>
          </details>
        </div>
      </div>
    </li>
  );
}

/** A loan request to copy. Only for what is borrowed, not for what the school owns. */
function Request({ lang }: { lang: Lang }) {
  const b = BORROW_TEXT[lang];
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const { journey } = useJourney();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const kits = KITS.filter((k) => plan.choices.picks.kits[k] === "borrow");
  if (!kits.length) return null;
  const names = MOBILISE_TEXT[lang].needs.items;
  const text = [b.request.title, "", ...(plan.title && !plan.free ? [plan.title] : []), format(b.request.science, { form: String(current?.input.form ?? (journey.classInfo?.form || "___")), students: journey.answers.students ?? "___" }), "", b.request.items, ...kits.map((k) => `- ${names[k]}: ${ADAPT_TEXT[lang].kits[k].purpose}`), "", ...b.request.blanks, "", b.request.fallback].join("\n");
  return (
    <div className="mt-2">
      <button type="button" onClick={async () => setStatus((await copyText(text)) ? "copied" : "failed")} className="min-h-11 font-semibold text-leaf underline" data-kitshare-copy>{PLAN_TEXT[lang].access.copy}</button>
      <span role="status" className="ml-2 font-semibold text-leaf">{status === "copied" ? "✓" : ""}</span>
      {status !== "idle" && <p className="mt-2 select-text whitespace-pre-line border-l-[6px] border-edge bg-white px-4 py-3 text-sm" data-kitshare-text>{text}</p>}
    </div>
  );
}
