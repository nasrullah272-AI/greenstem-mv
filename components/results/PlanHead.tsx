import type { ReactNode } from "react";

/** The dark band that opens a complete plan: what kind of plan it is, its name, and its programme if it has one. */
export default function PlanHead({ kind, title, meta, programme, state, children }: { kind: string; title: string; meta: string; programme: string | null; state: string; children?: ReactNode }) {
  return (
    <header className="on-dark bg-brand p-6 text-white sm:p-8" data-lesson-banner data-plan-state={state}>
      <p className="text-lg font-bold text-sun" data-plan-kind>{kind}</p>
      <h1 className="mt-1 max-w-4xl text-3xl font-semibold leading-tight md:text-4xl">{title}</h1>
      <p className="mt-2 text-lg">{meta}</p>
      {programme && <p className="mt-3 w-fit bg-sun px-3 py-1.5 font-bold text-ink" data-programme-name>{programme}</p>}
      {children}
    </header>
  );
}
