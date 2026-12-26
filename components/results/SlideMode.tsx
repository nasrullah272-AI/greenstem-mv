"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { downloadPptx } from "@/lib/pptx";
import type { Slide } from "@/lib/slides";

/** One slide, sized 16:9 (on a phone it grows with its text). Used on screen and in the landscape PDF. */
export function SlideFrame({ slide, index, total }: { slide: Slide; index: number; total: number }) {
  return (
    <div className="flex min-h-56 w-full flex-col sm:aspect-video print:aspect-video overflow-hidden rounded-xl border border-line bg-white p-[4%] text-ink print:rounded-none print:border-0">
      <div className="mb-[2%] h-1.5 w-16 rounded bg-sun print:bg-brand" aria-hidden="true" />
      <h2 className="font-display text-[clamp(1.2rem,3.4vw,2.6rem)] font-bold leading-tight text-brand print:text-[26pt]">{slide.title}</h2>
      {slide.subtitle && (
        <p className="mt-2 text-[clamp(0.9rem,2vw,1.5rem)] text-muted print:text-[15pt]">{slide.subtitle}</p>
      )}
      {slide.bullets.length > 0 && (
        <ul className="mt-[3%] flex list-disc flex-col gap-[1.5%] pl-[4%] text-[clamp(0.85rem,1.9vw,1.45rem)] leading-snug print:text-[14pt]">
          {slide.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
      <p className="mt-auto text-right text-[clamp(0.6rem,1vw,0.8rem)] text-muted print:text-[8pt]">
        GreenSTEM · {slide.label} · {index + 1}/{total}
      </p>
    </div>
  );
}

/** Full-screen slide mode (T06a): arrow keys and buttons, Esc to leave, teacher notes below. */
export default function SlideMode({
  slides,
  t,
  onClose,
  onPrint,
}: {
  slides: Slide[];
  t: Dictionary["results"]["slides"];
  onClose: () => void;
  onPrint: () => void;
}) {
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
                await downloadPptx(slides);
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
        <SlideFrame slide={slide} index={i} total={slides.length} />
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
          className="min-h-12 rounded-lg bg-sun px-5 py-2 font-bold text-ink hover:bg-[#ffcb5c] disabled:opacity-40"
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
