"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import type { FormValues } from "@/lib/form";
import type { ArrangementId } from "@/lib/mobilise";
import { enquiry, matchOrganisations, type Need, type Opportunity, type Organisation } from "@/lib/opportunities";

type Props = {
  lang: Lang;
  need: Need;
  classInfo: Pick<FormValues, "form"> | null;
  organisation: string | null;
  opportunity: string | null;
  onOrganisation: (o: Organisation) => void;
  onOpportunity: (p: Opportunity) => void;
  /** The showcase leaves out what a teacher needs only when planning for real. */
  brief?: boolean;
  /** Showcase only: what this choice changes in the plan. */
  note?: { title: string; expert: string };
  /** Only this way of working together. */
  mode?: ArrangementId | null;
};

/** Copies text, or shows it for copying by hand where the browser does not allow it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.append(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}

const row = (on: boolean) => `block w-full cursor-pointer border-l-[6px] px-4 py-2.5 text-left ${on ? "border-teal bg-brand-soft" : "border-line bg-white hover:bg-brand-soft"}`;

/** Who can help, what to do together, and how to ask. The same panel serves the workspace and the showcase. */
export default function ConnectPanel({ lang, need, classInfo, organisation, opportunity, onOrganisation, onOpportunity, brief = false, note, mode = null }: Props) {
  const t = CONNECT_TEXT[lang];
  const all = matchOrganisations(need)
    .map((o) => ({ ...o, opportunities: o.opportunities.filter((p) => mode === null || p.mode === mode) }))
    .filter((o) => o.opportunities.length > 0);
  // The showcase has room for three: the real ones, then one invented.
  const list = brief ? all.slice(0, 3) : all;
  const o = list.find((x) => x.id === organisation);
  const p = o?.opportunities.find((x) => x.id === opportunity);
  if (list.length === 0) return <p className="border-l-[6px] border-line bg-white px-4 py-3 text-muted" data-connect-panel>{t.pathNone}</p>;
  return (
    <div data-connect-panel>
      <div className={`grid items-start gap-x-6 gap-y-5 ${brief ? "lg:grid-cols-[1fr_1.45fr]" : "lg:grid-cols-[20rem_1fr]"}`}>
        <div>
          <h2 className="mb-2 font-sans text-lg font-bold">{t.matches}</h2>
          <ul className="flex flex-col gap-2" data-organisations>
            {list.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === organisation} onClick={() => onOrganisation(x)} className={row(x.id === organisation)} data-organisation={x.id} data-kind={x.kind}>
                  <span className="block font-bold leading-snug">{x.name[lang]}</span>
                  <span className="block text-sm text-muted">{x.why[lang]}</span>
                  <span className={`mt-0.5 block text-sm font-bold ${x.kind === "real" ? "text-leaf" : "text-ochre"}`}>{x.kind === "real" ? t.real : t.invented}</span>
                </button>
              </li>
            ))}
          </ul>
          {note && (
            <p className="mt-3 text-sm" data-plan-adapts>
              <strong className="text-leaf">{note.title}</strong> {note.expert}
            </p>
          )}
        </div>
        <div>
          <h2 className="mb-2 font-sans text-lg font-bold">{t.together}</h2>
          {!o ? (
            <p className="border-l-[6px] border-line bg-white px-4 py-3 text-muted">{t.pickOrganisation}</p>
          ) : (
            <ul className="flex flex-col gap-2" data-opportunities>
              {o.opportunities.map((x) => (
                <li key={x.id}>
                  <button type="button" aria-pressed={x.id === opportunity} onClick={() => onOpportunity(x)} className={row(x.id === opportunity)} data-opportunity={x.id} data-provenance={x.provenance}>
                    <span className="block font-bold leading-snug">{t.categories[x.category]}</span>
                    <span className="block text-sm">
                      {x.what[lang]}
                      {brief && x.duration.basis === "published" && ` ${x.duration.text[lang]}.`}
                    </span>
                    <span className={`block text-sm font-bold ${x.provenance === "published" ? "text-leaf" : "text-ochre"}`}>{t.provenance[x.provenance]}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {o && p && brief && <Contact key={p.id} lang={lang} need={need} o={o} p={p} classInfo={classInfo} brief />}
        </div>
      </div>
      {o && p && !brief && <Details key={p.id} lang={lang} need={need} o={o} p={p} classInfo={classInfo} />}
    </div>
  );
}

function Details({ lang, need, o, p, classInfo }: { lang: Lang; need: Need; o: Organisation; p: Opportunity; classInfo: Props["classInfo"] }) {
  const t = CONNECT_TEXT[lang];
  const facts: [string, string][] = [
    [t.purpose, p.purpose[lang]],
    [t.mode, t.modes[p.mode]],
    [t.duration, p.duration.text[lang]],
    [t.cost, o.kind === "real" ? t.costUnknown : t.costInvented],
    [t.evidence, PBD_TEXT[lang].competencies[p.evidence]],
  ];
  return (
    <section aria-label={t.categories[p.category]} className="mt-6 grid items-start gap-6 border-t-2 border-ink pt-5 lg:grid-cols-[1fr_24rem]" data-details={p.id}>
      <div>
        <h2 className="text-2xl">{t.categories[p.category]}</h2>
        <p className="font-semibold">{o.name[lang]}</p>
        <dl className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-sm font-semibold text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div>
            <dt className="text-sm font-semibold text-muted">{t.outcomes}</dt>
            <dd>
              <ul className="list-disc pl-5">
                {p.outcomes.map((x) => (
                  <li key={x.en}>{x[lang]}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <h3 className="mt-5 text-lg font-bold">{t.learning}</h3>
        <dl className="mt-1 grid gap-x-6 gap-y-3 border-t border-line pt-3 md:grid-cols-3" data-before-during-after>
          {([[t.before, t.beforeText], [t.during, t.duringText[p.mode]], [t.after, t.afterText]] as const).map(([k, v]) => (
            <div key={k}>
              <dt className="font-bold text-leaf">{k}</dt>
              <dd className="text-sm">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Contact lang={lang} need={need} o={o} p={p} classInfo={classInfo} />
    </section>
  );
}

export function Contact({ lang, need, o, p, classInfo, brief = false }: { lang: Lang; need: Need; o: Organisation; p: Opportunity; classInfo: Props["classInfo"]; brief?: boolean }) {
  const t = CONNECT_TEXT[lang];
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const text = enquiry(lang, need, p, classInfo);
  const copy = async (what: string) => setStatus((await copyText(what)) ? "copied" : "failed");
  // An exact address for this activity wins over the organisation's general one.
  const c = o.contact && { ...o.contact, ...(p.contact ?? {}) };
  const plain = "min-h-11 border border-white/60 px-3.5 font-semibold text-white hover:bg-white/10";
  return (
    <div className={`on-dark bg-brand text-white ${brief ? "mt-3 px-5 py-3.5" : "p-5"}`} data-contact={o.kind}>
      {c ? (
        <>
          <p className="font-bold text-sun">{c.label[lang]}</p>
          <p className="text-lg font-bold tabular-nums">
            {c.phone && <a href={`tel:+6${c.phone.replace(/\D/g, "")}`} className="text-white">{c.phone}</a>}
            {c.phone && c.email && <span className="font-normal text-[#c9d8d3]"> · </span>}
            {c.email && <span data-email>{c.email}</span>}
          </p>
          <p className="mt-0.5 text-sm text-[#c9d8d3]">
            {format(t.checked, { date: new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ms-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(o.contact!.checked)) })} {o.note![lang]}
          </p>
        </>
      ) : (
        <p className="text-[#e4ece9]">{t.noContact}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => void copy(text)} className="min-h-11 bg-white px-4 font-bold text-brand hover:bg-brand-soft" data-copy-enquiry>
          {t.copyEnquiry}
        </button>
        {!brief && c?.email && (
          <button type="button" onClick={() => void copy(c.email!)} className={plain} data-copy-email>
            {t.copyEmail}
          </button>
        )}
        {!brief && c && (
          <a href={c.url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center ${plain}`}>
            {t.website}
          </a>
        )}
        <span role="status" className="text-sm font-semibold text-sun">
          {status === "copied" && t.copied}
        </span>
      </div>
      {status === "failed" && <p role="alert" className="mt-2 text-sm">{t.copyFailed}</p>}
      {!brief && (
        <>
          <details className="mt-3" open={status === "failed" || undefined}>
            <summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold underline">{t.showEnquiry}</summary>
            <p className="select-all whitespace-pre-line bg-white p-3 text-sm text-ink" data-enquiry>
              {text}
            </p>
          </details>
          <p className="mt-2 text-sm text-[#c9d8d3]">{t.nothingSent}</p>
        </>
      )}
    </div>
  );
}
