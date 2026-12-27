"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useLessonState } from "@/components/LessonState";
import ReadinessCarry from "@/components/ReadinessCarry";
import { dictionary, type Lang } from "@/lib/i18n";
import { kitForTopic } from "@/lib/kits";

/**
 * T12 DEMO of the kit-loan request (owner decision, 10 Dec 2026).
 *
 * BRIEF rules still hold: no personal data, nothing stored. So every field is
 * pre-filled with sample values and locked, the form makes no network request,
 * and the confirmation lives in this component's memory only. The real flow is
 * built only after PDPA and data-governance sign-off (SPEC 16, item 15).
 */
export default function KitDemo({ lang }: { lang: Lang }) {
  const t = dictionary(lang);
  const k = t.kit;
  const { current } = useLessonState();
  const [sent, setSent] = useState(false);
  const resultsHref = lang === "en" ? "/results?lang=en" : "/results";
  const createHref = lang === "en" ? "/create?lang=en" : "/create";

  const kit = current ? kitForTopic(current.input.topicId) : null;

  if (!current || !kit) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-line bg-white p-8">
        <h1 className="text-2xl font-bold">{k.title}</h1>
        <p className="text-muted">{current ? k.noKit : k.noLesson}</p>
        <Link
          href={current ? resultsHref : createHref}
          className="inline-flex min-h-12 w-fit items-center rounded-lg bg-brand px-5 py-3 font-bold text-white hover:bg-[#0b3a22]"
        >
          {current ? k.back : t.create.title}
        </Link>
      </div>
    );
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault(); // demo: nothing leaves the browser
    setSent(true);
  };

  const fields: [string, string][] = [
    [k.name, k.nameSample],
    [k.school, k.schoolSample],
    [k.email, k.emailSample],
    [k.week, k.weekSample],
    [k.classes, k.classesSample],
  ];

  return (
    <div className="flex flex-col gap-6">
      <Link href={resultsHref} className="w-fit font-semibold text-leaf underline">
        ← {k.back}
      </Link>

      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-leaf">{k.eyebrow}</p>
        <h1 className="mt-1 text-4xl font-bold">{k.title}</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted">{k.intro}</p>
      </div>

      <p role="note" className="flex items-start gap-3 rounded-lg border border-[#f1d79a] bg-sun-soft p-4 text-sun-ink">
        <span className="shrink-0 rounded bg-sun px-2 py-0.5 text-xs font-bold text-ink">{k.demoLabel}</span>
        <span>{k.demoNote}</span>
      </p>

      <ReadinessCarry lang={lang} topicId={current.input.topicId} where="kit" />

      <div className="grid items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <aside className="on-dark flex flex-col gap-4 rounded-lg bg-brand p-6 text-white">
          <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-brand-deep">
            <Image src={kit.image} alt={k.imageAlt} fill sizes="22rem" className="object-cover" />
          </div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl font-bold">{kit.name[lang]}</h2>
            <span className="rounded bg-sun px-2 py-0.5 text-xs font-bold text-ink">{k.sampleLabel}</span>
          </div>
          <p className="w-fit rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">{k.available}</p>
          <div>
            <h3 className="font-sans text-sm font-bold uppercase tracking-wide text-sun">{k.contents}</h3>
            <ul className="mt-2 list-disc pl-5 text-[#e3f1e6]">
              {kit.contents[lang].map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <dl className="flex flex-col gap-1.5 border-t border-white/15 pt-4 text-sm text-[#cfe6d4]">
            <div>
              <dt className="inline font-semibold text-white">{k.loanPeriod}: </dt>
              <dd className="inline">{k.loanPeriodValue}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">{k.delivery}: </dt>
              <dd className="inline">{k.deliveryValue}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-white">{k.cost}: </dt>
              <dd className="inline">{k.costValue}</dd>
            </div>
          </dl>
          <p className="rounded-md bg-white/10 p-3 text-sm">
            <strong>{k.forLesson}:</strong> {current.lesson.title} · {t.results.form} {current.input.form} ·{" "}
            {current.lesson.curriculum.learningStandardCode}
          </p>
        </aside>

        {sent ? (
          <section role="status" className="flex flex-col gap-4 rounded-lg border-[1.5px] border-[#8fd19b] bg-white p-8">
            <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-2xl font-bold text-leaf">
              ✓
            </span>
            <h2 className="text-3xl font-bold">{k.sentTitle}</h2>
            <p className="text-muted">
              {k.sentReference}: <strong className="font-mono text-ink">GS-PJ-DEMO</strong>
            </p>
            <ol className="list-decimal pl-5 leading-relaxed">
              {k.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p className="rounded-md bg-sun-soft p-3 text-sm text-sun-ink">{k.sentNote}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={resultsHref}
                className="inline-flex min-h-12 items-center rounded-lg bg-brand px-5 py-3 font-bold text-white hover:bg-[#0b3a22]"
              >
                {k.back}
              </Link>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="min-h-12 rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-5 py-3 font-semibold text-brand hover:bg-brand-soft"
              >
                {k.again}
              </button>
            </div>
          </section>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-lg border border-line bg-white p-6">
            <h2 className="text-xl font-bold">{k.formTitle}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(([label, value]) => (
                <label key={label} className="flex flex-col gap-2 font-semibold">
                  {label}
                  {/* Locked sample value: the demo accepts no personal data. */}
                  <input
                    type="text"
                    value={value}
                    readOnly
                    aria-readonly="true"
                    className="min-h-12 rounded-lg border-[1.5px] border-line bg-paper px-4 py-3 font-normal text-muted"
                  />
                </label>
              ))}
            </div>
            <label className="flex items-start gap-3 rounded-lg bg-paper p-4 text-sm text-muted">
              <input type="checkbox" checked readOnly disabled className="mt-0.5 h-5 w-5 shrink-0 accent-brand" />
              <span>{k.consent}</span>
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                className="inline-flex min-h-12 items-center rounded-lg bg-brand px-6 py-3 font-bold text-white hover:bg-[#0b3a22]"
              >
                {k.submit}
              </button>
              <span className="text-sm text-muted">{k.replyTime}</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
