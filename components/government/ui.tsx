import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";

export const primary = "min-h-12 bg-teal px-6 text-lg font-bold text-white hover:bg-teal-deep";
export const quiet = "min-h-11 font-semibold text-leaf underline";
export const outline = "min-h-12 border border-brand bg-white px-5 font-semibold text-brand hover:bg-brand-soft";
/** Always on screen while invented results are shown. */
export function SimulationBanner({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const t = WORKSPACE_TEXT[lang].sim;
  return (
    <div role="note" className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-l-8 border-gold bg-sun-soft px-5 py-3 text-sun-ink" data-simulation-banner>
      <p>
        <strong className="block text-lg">{t.label}</strong>
        <span className="font-semibold">{t.name}</span>
      </p>
      <button type="button" onClick={onClose} className="min-h-11 border border-sun-ink bg-white px-4 font-bold text-sun-ink" data-close-simulation>{t.close}</button>
    </div>
  );
}
export function Fold({ title, name, open, children }: { title: string; name: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open || undefined} className="border-t border-line pt-1" data-fold={name}>
      <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{title}</summary>
      <div className="pb-5 pt-2">{children}</div>
    </details>
  );
}
export function Slider({ id, label, value, min, max, step, text, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; text: string; onChange: (n: number) => void }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="mt-2 font-semibold leading-snug">{label}</label>
      <output htmlFor={id} className="mt-auto text-2xl font-bold tabular-nums">{text}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full accent-teal" />
    </div>
  );
}
/** What changed, the consequence, the threshold and the action. */
export function Reading({ rows }: { rows: [string, string][] }) {
  return <dl className="flex flex-col" aria-live="polite" data-reading-panel>{rows.map(([k, v]) => <div key={k} className="border-t border-line py-3 first:border-t-2 first:border-ink"><dt className="font-bold text-leaf">{k}</dt><dd className="text-lg leading-snug">{v}</dd></div>)}</dl>;
}
export function Assumptions({ lang, items }: { lang: Lang; items: string[] }) {
  return <Fold title={STRATEGY_TEXT[lang].assumptions} name="assumptions"><ul className="list-disc space-y-1 pl-5">{items.map((x) => <li key={x}>{x}</li>)}</ul></Fold>;
}
/** One line of a list where nothing has been confirmed: an empty box and a few words, always in one column. */
export function Unchecked({ children, id }: { children: ReactNode; id?: string }) {
  return <li className="flex items-center gap-3 border-b border-line py-2.5 font-semibold" data-ready-item={id}><span aria-hidden="true" className="h-4 w-4 shrink-0 border-2 border-edge" />{children}</li>;
}
