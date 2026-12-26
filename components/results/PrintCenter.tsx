"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { PRINT_PARTS, partText, type PrintPart } from "@/lib/export";
import type { Dictionary, Lang } from "@/lib/i18n";
import { labelLine, type LessonLabel } from "@/lib/labels";
import { studentWorksheet } from "@/lib/results";
import type { Lesson, LessonInput } from "@/lib/schema";
import { buildSlides } from "@/lib/slides";
import { AnswersCard, FormativeCard, RubricCard } from "./AssessmentTab";
import GuideTab from "./GuideTab";
import PrintSummary from "./PrintSummary";
import { SlideFrame } from "./SlideMode";
import StudentWorksheet from "./StudentWorksheet";

type Props = {
  lesson: Lesson;
  input: LessonInput;
  lang: Lang;
  t: Dictionary;
  label: LessonLabel;
};

/**
 * "Cetak atau simpan" from mockups/review-teach.html (F09).
 * Each part prints on its own; the browser's print dialog also saves as PDF.
 * The worksheet part renders studentWorksheet() only, so it never prints answers.
 */
export function PrintPanel({ lesson, lang, t, label, onPrint }: Props & { onPrint: (part: PrintPart) => void }) {
  const r = t.results;
  const [part, setPart] = useState<PrintPart>("summary");
  const [status, setStatus] = useState<string | null>(null);

  async function copy() {
    const text = partText(lesson, part, r, lang, label);
    setStatus((await copyText(text)) ? r.copied : r.copyFailed);
  }

  return (
    <section aria-labelledby="print-title" className="rounded-lg border border-line bg-white p-6 print:hidden">
      <h2 id="print-title" className="text-sm font-semibold uppercase tracking-wide text-brand">
        {r.printTitle}
      </h2>
      <fieldset className="mt-3">
        <legend className="sr-only">{r.printPartLabel}</legend>
        <div className="flex flex-col gap-2">
          {PRINT_PARTS.map((p) => (
            <label key={p} className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="print-part"
                value={p}
                checked={part === p}
                onChange={() => {
                  setPart(p);
                  setStatus(null);
                }}
                className="h-4 w-4 accent-brand"
              />
              {r.printParts[p]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onPrint(part)}
          className="min-h-12 rounded-lg bg-brand px-5 py-2.5 font-bold text-white hover:bg-[#0b3a22]"
        >
          {r.print}
        </button>
        <button
          type="button"
          onClick={() => onPrint(part)}
          aria-describedby="pdf-hint"
          className="min-h-12 rounded-lg border-[1.5px] border-brand px-5 py-2.5 font-semibold text-brand hover:bg-brand-soft"
        >
          {r.savePdf}
        </button>
        <button
          type="button"
          onClick={copy}
          className="min-h-12 rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-5 py-2.5 font-semibold hover:bg-brand-soft"
        >
          {r.copy}
        </button>
      </div>
      <p id="pdf-hint" className="mt-2 text-xs text-muted">
        {r.pdfHint}
      </p>
      <p role="status" className="mt-1 text-sm">
        {status}
      </p>
      <p className="mt-3 rounded-lg border border-[#f1d79a] bg-sun-soft p-3 text-sm text-sun-ink">{r.notSaved}</p>
    </section>
  );
}

/**
 * Copies text, using the clipboard API where the browser allows it, and the
 * older selection-based method where it does not (some embedded browsers and
 * managed school machines block the clipboard API).
 */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the older method
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

export type PrintTarget = PrintPart | "slides";

/** Print-only copies of each part. Hidden on screen; only the chosen part prints. */
export function PrintArea({ lesson, input, lang, t, label, part }: Props & { part: PrintTarget | null }) {
  const r = t.results;
  const teacherHeader = (
    <p className="mb-3 border-b border-line pb-2 text-[9pt] text-muted">
      GreenSTEM · {lesson.title} · {labelLine(label, lesson, r)}
    </p>
  );
  const show = (p: PrintTarget) => (part === p ? "hidden print:block" : "hidden");
  const slides = part === "slides" ? buildSlides(lesson, input, t, label) : [];
  return (
    <div data-print-area>
      <section data-part="summary" className={show("summary")}>
        <PrintSummary
          lesson={lesson}
          input={input}
          lang={lang}
          t={r}
          label={label}
          labels={{
            theme: t.create.themeOptions[input.theme],
            ability: t.create.proficiencyOptions[input.proficiency],
            language: t.create.languageOptions[input.language],
          }}
        />
      </section>
      <section data-part="guide" className={show("guide")}>
        {teacherHeader}
        <GuideTab lesson={lesson} t={r} />
      </section>
      <section data-part="worksheet" className={show("worksheet")}>
        <StudentWorksheet sheet={studentWorksheet(lesson)} t={r} formLabel={r.form} />
      </section>
      <section data-part="rubric" className={show("rubric")}>
        {teacherHeader}
        <div className="flex flex-col gap-4">
          <RubricCard lesson={lesson} t={r} />
          <FormativeCard lesson={lesson} t={r} />
        </div>
      </section>
      <section data-part="answers" className={show("answers")}>
        {teacherHeader}
        <AnswersCard lesson={lesson} t={r} />
      </section>
      <section data-part="slides" className={show("slides")}>
        {slides.map((s, i) => (
          <div key={s.id} className="slide-page">
            <SlideFrame slide={s} index={i} total={slides.length} />
          </div>
        ))}
      </section>
    </div>
  );
}

/** Renders the chosen part, opens the print dialog, then clears it. */
export function usePrint() {
  const [part, setPart] = useState<PrintTarget | null>(null);
  const print = (p: PrintTarget) => {
    flushSync(() => setPart(p)); // the chosen part must be in the page before the dialog opens
    window.print();
    setPart(null);
  };
  return { part, print };
}
