import type { Dictionary } from "@/lib/i18n";

/** The three-step header: Pilih → AI mendraf → Semak & ajar. Round 2: a pill with the current step filled. */
export default function StepHeader({ current, t }: { current: 1 | 2 | 3; t: Dictionary["steps"] }) {
  const steps = [t.choose, t.draft, t.review];
  return (
    <ol
      className="inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-white p-1.5 text-sm print:hidden"
      aria-label={`${t.label} ${current} ${t.of} 3`}
    >
      {steps.map((name, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li
            key={name}
            aria-current={state === "current" ? "step" : undefined}
            className={
              state === "current"
                ? "flex items-center gap-2 rounded-full bg-brand px-3.5 py-1.5 font-semibold text-white"
                : "flex items-center gap-2 px-3.5 py-1.5 text-muted"
            }
          >
            <span
              aria-hidden="true"
              className={
                state === "current"
                  ? "flex h-5 w-5 items-center justify-center rounded-full bg-sun text-xs font-bold text-ink"
                  : state === "done"
                    ? "flex h-5 w-5 items-center justify-center rounded-full bg-leaf text-xs font-bold text-white"
                    : "flex h-5 w-5 items-center justify-center rounded-full border border-[#b9d3bd] text-xs font-bold"
              }
            >
              {state === "done" ? "✓" : n}
            </span>
            {name}
          </li>
        );
      })}
    </ol>
  );
}
