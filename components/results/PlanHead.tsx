import type { ReactNode } from "react";

/** The dark band that opens a complete plan: what kind of plan it is, its name, and its programme if it has one. */
export default function PlanHead({ kind, title, meta, programme, note = null, state, children }: { kind: string; title: string; meta: string; programme: string | null; note?: string | null; state: string; children?: ReactNode }) {
  return (
    <header className="on-dark bg-brand p-6 text-white sm:p-8 print:border-b-4 print:border-teal print:bg-white print:p-0 print:pb-3 print:text-ink" data-lesson-banner data-plan-state={state}>
      <p className="text-lg font-bold text-sun print:text-leaf" data-plan-kind>{kind}</p>
      <h1 className="mt-1 max-w-4xl text-3xl font-semibold leading-tight md:text-4xl">{title}</h1>
      <p className="mt-2 text-lg">{meta}</p>
      {programme && <p className="mt-3 w-fit bg-sun px-3 py-1.5 font-bold text-ink" data-programme-name>{programme}</p>}
      {children}
      {note && <p className="mt-4 text-lg font-bold text-sun print:hidden" data-updated>✓ {note}</p>}
    </header>
  );
}
