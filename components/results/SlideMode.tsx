"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { downloadPptx } from "@/lib/pptx";
import type { Slide } from "@/lib/slides";
import { drawVisual } from "@/lib/visuals";
import Visual, { creditLine } from "./Visual";

/**
 * One slide, sized 16:9 (on a phone it grows with its text). Used on screen and in the landscape PDF.
 * Coloured for projection; in print the band turns white to save ink.
 */
export function SlideFrame({ slide, index, total, t }: { slide: Slide; index: number; total: number; t: Dictionary["results"] }) {
  const { visual, table, bullets } = slide;
  const picture = visual && <Visual name={visual.name} t={t} look="slide" credit={false} className="w-full" />;
  return (
    <div className="flex min-h-56 w-full flex-col overflow-hidden rounded-xl border border-line bg-white text-ink sm:aspect-video print:aspect-video print:rounded-none print:border-0">
      <div className="border-b-[6px] border-sun bg-brand px-[4%] py-[1.6%] text-white print:border-b-2 print:border-brand print:bg-white print:text-brand">
        <h2 className="font-display text-[clamp(1.15rem,2.9vw,2.2rem)] font-bold leading-tight print:text-[24pt]">{slide.title}</h2>
        {slide.subtitle && <p className="mt-1 text-[clamp(0.85rem,1.7vw,1.3rem)] text-[#c9d8d3] print:text-[14pt] print:text-muted">{slide.subtitle}</p>}
      </div>
      <div className={`flex min-h-0 flex-1 flex-col px-[4%] py-[1.6%] ${picture && bullets.length > 0 ? "gap-[3%] sm:flex-row sm:items-center print:flex-row print:items-center" : ""}`}>
        {bullets.length > 0 && (
          <ul className="flex flex-1 list-disc flex-col gap-[0.5em] pl-[1.4em] text-[clamp(0.85rem,1.8vw,1.4rem)] leading-snug marker:text-leaf print:text-[14pt]">
            {bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        )}
        {picture && (bullets.length > 0 ? <div className="mt-3 w-full sm:mt-0 sm:w-[54%] print:mt-0 print:w-[54%]">{picture}</div> : (
          // A squarer drawing on its own is held to half the width, so that it fits the height.
          <div className={drawVisual(visual.name, visual.lang, "slide").width < 700 ? "mx-auto w-full sm:w-1/2 print:w-1/2" : "w-full"}>{picture}</div>
        ))}
        {table && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] border-collapse text-[clamp(0.8rem,1.5vw,1.15rem)] print:text-[12pt]">
              <thead>
                <tr className="bg-brand-soft">
                  {table.columns.map((c) => (
                    <th key={c} scope="col" className="border border-muted px-3 py-[0.45em] text-left">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((r) => (
                  <tr key={r}>
                    <th scope="row" className="border border-muted px-3 py-[0.45em] text-left font-normal">
                      {r}
                    </th>
                    {table.columns.slice(1).map((c) => (
                      <td key={c} className="border border-muted" />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="px-[4%] pb-[1.2%] text-right text-[clamp(0.6rem,1vw,0.8rem)] text-muted print:text-[8pt]">
        {visual && `${creditLine(drawVisual(visual.name, visual.lang, "slide"), t.visuals)} · `}GreenSTEM · {slide.label} · {index + 1}/{total}
      </p>
    </div>
  );
}

/** Full-screen slide mode (T06a): arrow keys and buttons, Esc to leave, teacher notes below. */
export default function SlideMode({
  slides,
  results,
  onClose,
  onPrint,
}: {
  slides: Slide[];
  results: Dictionary["results"];
  onClose: () => void;
  onPrint: () => void;
}) {
  const t = results.slides;
  const [i, setI] = useState(0);
  const [pptx, setPptx] = useState<"idle" | "busy" | "failed">("idle");
  const dialog = useRef<HTMLDivElement>(null);
  const slide = slides[i]!;

  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        setI((n) => Math.min(n + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setI((n) => Math.max(n - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slides.length, onClose]);

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t.open}
      tabIndex={-1}
      className="on-dark fixed inset-0 z-50 flex flex-col gap-3 overflow-y-auto bg-brand-deep p-3 outline-none sm:p-6 print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-white">
        <p className="text-sm" aria-live="polite">
          {t.counter} {i + 1} / {slides.length}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pptx === "busy"}
            onClick={async () => {
              setPptx("busy");
              try {
                await downloadPptx(slides, results.visuals);
                setPptx("idle");
              } catch {
                setPptx("failed");
              }
            }}
            className="rounded-lg border border-white/40 px-3 py-1.5 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            {pptx === "busy" ? t.preparingPptx : t.downloadPptx}
          </button>
          <button type="button" onClick={onPrint} className="rounded-lg border border-white/40 px-3 py-1.5 text-sm hover:bg-white/10">
            {t.printPdf}
          </button>
          <button type="button" onClick={onClose} className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-ink">
            {t.close}
          </button>
        </div>
      </div>

      {pptx === "failed" && (
        <p role="alert" className="mx-auto w-full max-w-6xl rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {t.pptxFailed}
        </p>
      )}

      <div className="mx-auto w-full max-w-6xl">
        <SlideFrame slide={slide} index={i} total={slides.length} t={results} />
      </div>

      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setI((n) => Math.max(n - 1, 0))}
          disabled={i === 0}
          className="min-h-12 rounded-lg border border-white/40 px-5 py-2 font-semibold text-white hover:bg-white/10 disabled:opacity-40"
        >
          ← {t.previous}
        </button>
        <p className="hidden text-xs text-white/70 sm:block">{t.help}</p>
        <button
          type="button"
          onClick={() => setI((n) => Math.min(n + 1, slides.length - 1))}
          disabled={i === slides.length - 1}
          className="min-h-12 rounded-lg bg-sun px-5 py-2 font-bold text-ink hover:bg-[#efd7a6] disabled:opacity-40"
        >
          {t.next} →
        </button>
      </div>

      {slide.notes.length > 0 && (
        <section className="mx-auto w-full max-w-6xl rounded-lg bg-white/10 p-4 text-sm text-white">
          <h3 className="font-semibold">{t.notes}</h3>
          <ul className="mt-1 list-disc pl-5">
            {slide.notes.map((n, k) => (
              <li key={k}>{n}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
