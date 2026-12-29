"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { format, type Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { BORROW_TEXT } from "@/lib/i18n/borrow";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { SPECIALIST_TEXT } from "@/lib/i18n/specialist";
import { COOL_SCHOOL_JOURNEY, readinessOf, SHORTAGE_JOURNEY } from "@/lib/journey";
import { allocate, PARTNERS, requested, STORY, SUPPORT, WORKFLOW, type Line } from "@/lib/mobilise";
import { topicRule, type Readiness } from "@/lib/readiness";
import ActivityCard from "./ActivityCard";
import { INSTRUMENTS, PROFILES, type Instrument } from "@/lib/specialist";
import BorrowGuide from "./BorrowGuide";
import Catalogue from "./Catalogue";
import EquipmentGuide from "./EquipmentGuide";
import { chipClass } from "./fields";
import GapList from "./GapList";
import { useJourney } from "./JourneyState";
import { useLessonState } from "./LessonState";
import AccessStart from "./teacher/AccessStart";
import { Card, List } from "./results/ui";
import { usePlan } from "./usePlan";
import SpecialistKit, { Factors, OwnedQuestion } from "./SpecialistKit";

const primary = "inline-flex min-h-12 items-center rounded-lg bg-teal px-5 py-2.5 font-bold text-white hover:bg-teal-deep";
const secondary = "inline-flex min-h-12 items-center rounded-lg border-[1.5px] border-brand bg-white px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft";

/**
 * Stages 4 and 5 on one screen (T17): the class's real gaps become an allocation, a simulated
 * Hab STEM request and a community link. It sends nothing, stores nothing and contacts nobody.
 */
export default function Mobilise({ lang }: { lang: Lang }) {
  const t = MOBILISE_TEXT[lang];
  const j = JOURNEY_TEXT[lang];
  const { journey, start } = useJourney();
  const { current } = useLessonState();
  const plan = usePlan(lang);
  const result = readinessOf(journey);
  const readinessHref = lang === "en" ? "/readiness?lang=en" : "/readiness";

  const fold = useRef<HTMLDetailsElement>(null);
  // A link such as "/kit#borrow" or a scanned label points into the details: unfold them first.
  useEffect(() => {
    const open = () => {
      const el = fold.current?.querySelector(`[id="${decodeURIComponent(window.location.hash.slice(1))}"]`);
      if (!el || !fold.current) return;
      fold.current.open = true;
      if (el instanceof HTMLDetailsElement) el.open = true;
      setTimeout(() => el.scrollIntoView(), 50);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  return (
    <div className="flex flex-col gap-10">
      <div className="print:hidden"><AccessStart lang={lang} /></div>
      {/* The full loan demonstration serves a class from Classroom Readiness, or a visitor. An open plan does not need it. */}
      <details ref={fold} hidden={plan.kind !== null && !result} open={result && !current ? true : undefined} className="border-t border-line pt-1" data-kit-details>
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline print:hidden">{TEACHER_TEXT[lang].access.details}</summary>
        <div className="flex flex-col gap-8 pt-3">
      <p className="max-w-3xl text-lg text-muted print:hidden">{t.intro}</p>
      <p role="note" className="flex items-start gap-3 rounded-lg border border-[#dcc48f] bg-sun-soft p-4 text-sun-ink print:hidden">
        <span className="shrink-0 rounded bg-sun px-2 py-0.5 text-xs font-bold text-ink">{t.demoLabel}</span>
        <span>{t.demo}</span>
      </p>
      {result && <nav aria-label={t.title} className="flex flex-wrap gap-x-6 border-b border-line print:hidden">
        {([...(result?.arrangement ? [["kit", t.jump.kit] as const] : []), ["needs", t.jump.needs], ...(result ? [["borrow", BORROW_TEXT[lang].jump] as const] : []), ["workflow", t.jump.workflow], ["guide", t.jump.guide], ["catalogue", t.jump.catalogue]] as const).map(([id, label]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
            {label}
          </a>
        ))}
      </nav>}

      {result ? (
        <>
          {result.arrangement && <SpecialistKit lang={lang} />}
          <Needs lang={lang} r={result} readinessHref={readinessHref} />
        </>
      ) : (
        <section id="needs" className="rounded-lg border-[1.5px] border-[#7fb5b9] bg-white p-6 print:hidden" data-start>
          <h2 className="text-2xl font-bold">{t.start.title}</h2>
          <p className="mt-2 max-w-3xl text-muted">{t.start.text}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => start(COOL_SCHOOL_JOURNEY)} className={primary} data-example>
              {t.start.example}
            </button>
            <button type="button" onClick={() => start(SHORTAGE_JOURNEY)} className={secondary} data-example-shortage>
              {SPECIALIST_TEXT[lang].shortage.button}
            </button>
            <Link href={readinessHref} className={secondary}>
              {t.start.readiness}
            </Link>
          </div>
          <p className="mt-3 text-sm text-muted">{j.exampleNote} {SPECIALIST_TEXT[lang].shortage.note}</p>
        </section>
      )}
      <EquipmentGuide lang={lang} />
      {/* Useful, but not needed for the first decision. */}
      <details className="border-t border-line pt-1" data-more>
        <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline print:hidden">{TEACHER_TEXT[lang].more}</summary>
        <div className="flex flex-col gap-8 pt-3">
          {result && <Story lang={lang} r={result} />}
          {result?.arrangement && <ActivityCard lang={lang} />}
          <Catalogue lang={lang} />
        </div>
      </details>
        </div>
      </details>
    </div>
  );
}

/** Six steps from need to assessment, filled in from what this class chose. */
function Story({ lang, r }: { lang: Lang; r: Readiness }) {
  const t = SPECIALIST_TEXT[lang];
  const names = MOBILISE_TEXT[lang].needs.items;
  const { journey } = useJourney();
  const list = (xs: Line[]) => xs.map((l) => names[l.item]).join(", ");
  const lines = allocate(r, journey.answers).filter((l) => (INSTRUMENTS as readonly string[]).includes(l.item) || l.source === "kitDirect" || l.source === "kitShare");
  const borrowed = requested(lines);
  const own = lines.filter((l) => l.source === "assets");
  const check = lines.filter((l) => l.source === "check");
  const partner = PARTNERS.find((p) => p.id === journey.partnerId && p.topics.includes(journey.classInfo!.topicId));
  const text: Record<(typeof STORY)[number], string> = {
    need: r.arrangement && journey.answers.investigations?.length ? journey.answers.investigations.map((i) => t.kit.instruments[i].question).join(" ") : t.story.needNone,
    equipment:
      [
        borrowed.length ? borrowed.map((l) => `${names[l.item]} (${l.source === "kitDirect" ? "KitDirect" : "KitShare"})`).join(", ") + "." : "",
        own.length ? format(t.story.owned, { items: list(own) }) + "." : "",
        check.length ? format(t.story.equipmentCheck, { items: list(check) }) + "." : "",
      ]
        .filter(Boolean)
        .join(" ") || t.story.equipmentNone,
    expert: partner ? partner.name[lang] : t.story.expertNone,
    investigate: t.story.investigate,
    design: t.story.design,
    assess: t.story.assess,
  };
  return (
    <section aria-labelledby="story-title" className="rounded-lg border-[1.5px] border-[#7fb5b9] bg-white p-5 print:hidden" data-story>
      <h2 id="story-title" className="font-sans text-sm font-bold uppercase tracking-wide text-leaf">
        {t.story.title}
      </h2>
      <ol className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STORY.map((id, i) => (
          <li key={id} className="flex gap-3 text-sm" data-story-step={id}>
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sun font-bold text-ink">
              {i + 1}
            </span>
            <div>
              <p className="font-bold">{t.story.steps[id]}</p>
              <p>{text[id]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Needs({ lang, r, readinessHref }: { lang: Lang; r: Readiness; readinessHref: string }) {
  const t = MOBILISE_TEXT[lang];
  const n = t.needs;
  const j = JOURNEY_TEXT[lang];
  const { journey } = useJourney();
  const lines = allocate(r, journey.answers);
  const s = SPECIALIST_TEXT[lang];
  // The kit cards already show every instrument, so ones nobody chose are left out here.
  const shown = lines.filter((l) => l.source !== "notChosen" || l.reason === "declined" || !r.arrangement);
  const isInstrument = (x: string): x is Instrument => (INSTRUMENTS as readonly string[]).includes(x);
  const topic = topicRule(journey.classInfo!.topicId);
  const count = (l: Line) =>
    l.short !== null && l.have !== null && l.need !== null ? format(n.counts, { have: l.have, need: l.need, short: l.short }) : l.need !== null ? format(n.needOnly, { need: l.need }) : "–";
  const tone = (l: Line) => (l.source === "unresolved" ? "bg-red-50 text-red-900 ring-1 ring-red-300" : l.source === "assets" ? "bg-brand-soft text-brand" : l.source === "notChosen" || l.source === "check" ? "bg-paper text-muted" : "bg-sun-soft text-ochre");
  return (
    <>
      <section id="needs" aria-labelledby="needs-title" className="flex scroll-mt-4 flex-col gap-4 print:hidden">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="needs-title" className="text-2xl font-bold">
              {n.title}
            </h2>
            <p className="mt-1 text-muted">{n.intro}</p>
          </div>
          <Link href={readinessHref} className="inline-flex min-h-11 items-center font-semibold text-leaf underline">
            {j.carry.title}: {j.carry.edit.toLowerCase()}
          </Link>
        </div>
        {journey.example && <p className="text-sm font-semibold text-ochre">{j.exampleOn}</p>}
        {r.arrangement ? (
          <p className="font-semibold">
            {j.recommendations.grouping.options[r.recommendations.grouping.chosen]}. {format(j.countText, { groups: r.arrangement.groups, size: r.arrangement.size, controls: r.arrangement.controls })}
          </p>
        ) : (
          <p className="text-sm text-muted">{n.general}</p>
        )}

        <ul className="grid gap-3 lg:grid-cols-2" data-lines>
          {shown.map((l) => (
            <li key={l.item} className={`flex flex-col gap-1 rounded-lg border border-line bg-white p-4 ${l.source === "notChosen" ? "opacity-80" : ""}`} data-line={l.item} data-source={l.source} data-tier={l.tier}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-sans text-base font-bold">{n.items[l.item]}</h3>
                <span className={`rounded px-2 py-0.5 text-sm font-bold ${tone(l)}`}>{n.sources[l.source]}</span>
              </div>
              <p className="text-xs font-semibold text-muted">{n.tiers[l.tier]}</p>
              {count(l) !== "–" && <p className="text-sm font-semibold tabular-nums">{count(l)}</p>}
              <p className="text-sm">{n.reasons[l.reason]}</p>
              {l.item in PROFILES && (l.source === "kitShare" || l.source === "kitDirect" || l.source === "localConnect") && <Factors lang={lang} item={l.item as keyof typeof PROFILES} />}
              {l.reason === "askFirst" && isInstrument(l.item) && <OwnedQuestion lang={lang} item={l.item} />}
            </li>
          ))}
        </ul>
        {r.justification && (
          <p className="text-sm">
            {j.justify.given}: <strong>{j.justify.options[r.justification]}</strong>
          </p>
        )}

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card title={n.open}>
            <GapList lang={lang} gaps={r.gaps} />
          </Card>
          <Card title={s.routes.title} className="min-w-0">
            <p className="text-sm">{s.routes.intro}</p>
            <dl className="mt-3 flex flex-col gap-3 text-sm" data-routes>
              {s.routes.rows.map(([name, use, example], i) => (
                <div key={name}>
                  <dt className="font-bold">
                    {i + 1}. {name}
                  </dt>
                  <dd>
                    {use}. <span className="text-muted">{example}.</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-muted">
              {s.routes.note} {s.factors.note}
            </p>
          </Card>
        </div>

        {topic && r.recommendations.preparation.chosen === "premade" && (
          <Card title={t.prep.title}>
            <p className="text-sm">{format(t.prep.intro, { base: topic.preparationMinutes })}</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {([[t.prep.moved, t.prep.movedItems], [t.prep.stays, t.prep.staysItems]] as const).map(([title, items]) => (
                <div key={title}>
                  <h3 className="mb-1 font-sans text-sm font-bold">{title}</h3>
                  <List items={items} className="text-sm" />
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">{t.prep.note}</p>
          </Card>
        )}
      </section>
      <BorrowGuide lang={lang} r={r} />
      <Workflow lang={lang} items={requested(lines)} />
    </>
  );
}

/** The simulated request. "Next" only moves a number in this page's memory. */
function Workflow({ lang, items }: { lang: Lang; items: Line[] }) {
  const t = MOBILISE_TEXT[lang];
  const f = t.flow;
  const { journey, setMobilise } = useJourney();
  const { step, support } = journey;
  const who = (w: (typeof WORKFLOW)[number]["who"]) => (w === "support" ? f.support[support] : f.roles[w]);
  const last = WORKFLOW.length - 1;
  return (
    <section id="workflow" aria-labelledby="workflow-title" className="on-dark flex scroll-mt-4 flex-col gap-4 rounded-lg bg-brand p-6 text-white print:hidden" data-workflow data-step={step}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="workflow-title" className="text-2xl font-bold">
            {f.title} <span className="ml-1 rounded bg-sun px-2 py-0.5 align-middle font-sans text-xs font-bold text-ink">{t.demoLabel}</span>
          </h2>
          <p className="mt-1 max-w-3xl text-[#c9d8d3]">{f.intro}</p>
        </div>
        <Image src="/images/kit-urusetia.jpg" alt={f.imageAlt} title={f.imageAlt} width={168} height={112} className="hidden rounded-md object-cover sm:block" />
      </div>
      {items.length === 0 ? (
        <p className="rounded-md bg-white/10 p-4" data-nothing>
          {f.nothing}
        </p>
      ) : (
        <>
          <p>
            <strong>{f.list}</strong>{" "}
            {items.map((l) => `${t.needs.items[l.item]}${l.short ? ` × ${l.short}` : ""} (${l.source === "kitDirect" ? "KitDirect" : "KitShare"})`).join("; ")}
          </p>
          <fieldset className="rounded-md bg-white p-4 text-ink">
            <legend className="float-left mb-2 w-full font-semibold">{f.who}</legend>
            <div className="clear-both flex flex-wrap gap-2">
              {SUPPORT.map((s) => (
                <label key={s} className="cursor-pointer">
                  <input type="radio" name="support" value={s} checked={support === s} onChange={() => setMobilise({ support: s })} className="peer sr-only" />
                  <span className={chipClass}>{f.support[s]}</span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">
              {f.supportNote[support]} {f.both}
            </p>
          </fieldset>
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW.map((w, i) => (
              <li key={w.id} aria-current={i === step ? "step" : undefined} data-role={w.who} className={`rounded-md p-3 text-sm ${i === step ? "bg-white text-ink" : i < step ? "bg-white/20" : "bg-white/10"}`}>
                <p className="font-bold">
                  {i < step ? "✓" : `${i + 1}.`} {f.steps[w.id].name}
                </p>
                <p className={`text-xs font-semibold ${i === step ? "text-leaf" : "text-sun"}`}>{who(w.who)}</p>
                <p className="mt-1">{w.id === "preparation" && items.some((l) => l.item === "loggers") ? f.instrumentCheck : f.steps[w.id].text}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setMobilise({ step: step === last ? 0 : step + 1 })} className="min-h-12 rounded-lg bg-sun px-5 py-2.5 font-bold text-ink hover:brightness-95" data-next-step>
              {step === last ? f.again : f.next}
            </button>
            <p role="status">{step === last ? f.done : `${step + 1}/${WORKFLOW.length}: ${f.steps[WORKFLOW[step]!.id].name}`}</p>
          </div>
        </>
      )}
      <p className="border-t border-white/15 pt-3 text-sm text-[#c9d8d3]">{f.hub}</p>
    </section>
  );
}
