import type { Dictionary } from "@/lib/i18n";

/** The three-step header from the mockups: Pilih → AI mendraf → Semak & ajar. */
export default function StepHeader({ current, t }: { current: 1 | 2 | 3; t: Dictionary["steps"] }) {
  const steps = [t.choose, t.draft, t.review];
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm print:hidden" aria-label={`${t.label} ${current} ${t.of} 3`}>
      {steps.map((name, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li key={name} className="flex items-center gap-2" aria-current={state === "current" ? "step" : undefined}>
            <span
              className={
                state === "todo"
                  ? "flex h-6 w-6 items-center justify-center rounded-full border border-line text-muted"
                  : "flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white"
              }
            >
              {state === "done" ? "✓" : n}
            </span>
            <span className={state === "current" ? "font-semibold" : "text-muted"}>{name}</span>
            {n < 3 && <span aria-hidden="true" className="text-line">—</span>}
          </li>
        );
      })}
    </ol>
  );
}
