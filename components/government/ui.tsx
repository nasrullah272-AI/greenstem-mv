import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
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
