"use client";

import Link from "next/link";
import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { BORROW_TEXT } from "@/lib/i18n/borrow";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { SPECIALIST_TEXT } from "@/lib/i18n/specialist";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import type { Instrument } from "@/lib/specialist";
import { useJourney } from "../JourneyState";
import { useLessonState } from "../LessonState";
import { InstrumentPhoto } from "../Photo";
import { copyText } from "./ConnectPanel";

/** What Cool School needs, for a teacher who has not opened a lesson yet. */
const EXAMPLE: Record<Lang, string[]> = {
  ms: ["12 kotak kasut yang sama saiz. Alternatif: kotak kadbod terpakai yang seragam.", "12 termometer makmal. Alternatif: 6 termometer bagi 3 kumpulan yang lebih besar.", "Plastik lut sinar dan pita pelekat", "Kerajang aluminium", "Kad tebal dan surat khabar lama", "Jam randik, pembaris dan gunting"],
  en: ["12 shoeboxes of the same size. Alternative: used cardboard boxes of one size.", "12 laboratory thermometers. Alternative: 6 thermometers for 3 larger groups.", "Clear plastic and sticky tape", "Aluminium foil", "Thick card and old newspaper", "Stopwatch, ruler and scissors"],
};
const KITS: Instrument[] = ["camera", "loggers", "anemometer"];

/**
 * The first screen of ACCESS: what the school has, then what it could borrow. Ticks are kept on this screen only.
 * Nothing here is a condition for teaching, and who owns or runs the kits is not the teacher's question.
 */
export default function AccessStart({ lang }: { lang: Lang }) {
  const t = TEACHER_TEXT[lang];
  const a = t.access;
  const b = BORROW_TEXT[lang];
  const { current } = useLessonState();
  const { journey } = useJourney();
  const names = MOBILISE_TEXT[lang].needs.items;
  const uses = SPECIALIST_TEXT[lang].kit.instruments;
  const items = (current?.lesson.materialsPreparation.materials ?? EXAMPLE[lang]).map((x) => x.split(/ (?:Alternatif|Alternative): /));
  const [missing, setMissing] = useState<number[]>([]);
  const [kits, setKits] = useState<Instrument[]>([]);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const to = (path: string) => (lang === "en" ? `${path}?lang=en` : path);
  const flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const text = [b.request.title, "", format(b.request.science, { form: String(current?.input.form ?? (journey.classInfo?.form || "___")), students: journey.answers.students ?? "___" }), "", b.request.items, ...kits.map((k) => `- ${names[k]}`), "", ...b.request.blanks, "", b.request.fallback].join("\n");
  return (
    <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[1.1fr_1fr]" data-access>
      <section aria-labelledby="kitdirect" data-kitdirect>
        <h2 id="kitdirect" className="text-3xl text-leaf">KitDirect</h2>
        <p className="text-lg">{a.direct}</p>
        <fieldset className="mt-3">
          <legend className="font-bold">{a.own}</legend>
          <ul className="mt-1 border-t border-line">
            {items.map(([name, other], i) => {
              const gone = missing.includes(i);
              return (
                <li key={name} className="border-b border-line">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3.5 py-1.5">
                    <input type="checkbox" checked={!gone} onChange={() => setMissing(flip(missing, i))} className="h-6 w-6 shrink-0 accent-teal" data-own={i} />
                    <span>
                      {name}
                      {gone && other && <span className="block font-semibold text-ochre" data-instead>{a.instead}: {other}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <p role="status" className="mt-2.5 font-bold" data-missing={missing.length}>{missing.length ? format(a.missing, { n: missing.length }) : a.none}</p>
        {!current && <p className="text-sm text-muted">{a.exampleNote}</p>}
        <Link href={to(current ? "/results" : "/plan")} className="mt-4 inline-flex min-h-14 w-full items-center justify-center bg-teal px-7 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-next-stage>
          {current ? a.next : a.planFirst}
        </Link>
        {current && <p className="mt-2 text-muted">{a.anyway}</p>}
      </section>
      <section aria-labelledby="kitshare" data-kitshare>
        <h2 id="kitshare" className="text-3xl text-leaf">KitShare</h2>
        <p className="text-lg">{a.share}</p>
        <p className="text-muted">{a.optional}</p>
        <ul className="mt-3 border-t border-line">
          {KITS.map((k) => (
            <li key={k} className="border-b border-line">
              <label className="flex min-h-12 cursor-pointer items-center gap-4 py-2">
                <InstrumentPhoto lang={lang} name={k} className="w-24" />
                <span className="flex-1">
                  <span className="block text-lg font-bold">{names[k]}</span>
                  <span className="block text-sm text-muted">{uses[k].question}</span>
                </span>
                <input type="checkbox" checked={kits.includes(k)} onChange={() => { setKits(flip(kits, k)); setStatus("idle"); }} className="h-6 w-6 shrink-0 accent-teal" data-borrow-pick={k} />
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" disabled={!kits.length} onClick={async () => setStatus((await copyText(text)) ? "copied" : "failed")} className="min-h-12 border-2 border-brand px-5 font-bold text-brand hover:bg-brand-soft disabled:border-line disabled:text-muted" data-kitshare-copy>
            {b.copy}
          </button>
          <span role="status" className="font-semibold text-leaf">{status === "copied" ? "✓" : ""}</span>
        </div>
        {status !== "idle" && kits.length > 0 && <p className="mt-3 select-text whitespace-pre-line border-l-[6px] border-edge bg-white px-4 py-3 text-sm" data-kitshare-text>{text}</p>}
        <p className="mt-2 font-semibold text-ochre">{a.shareNote}</p>
        <p className="mt-5 border-t-4 border-brand pt-3">
          <span className="font-display text-2xl font-semibold text-leaf">LocalConnect</span>
          <Link href={to("/connect")} className="flex min-h-11 items-center font-semibold text-leaf underline" data-to-connect>{a.experts}</Link>
        </p>
      </section>
    </div>
  );
}
