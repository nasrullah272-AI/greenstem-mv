import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";

const PATHS = ["/readiness", "/create", "/results"] as const;

/** Planning is one job with three parts (V3.1). Checking the class first is useful, never required. */
export default function PlanSteps({ lang, current }: { lang: Lang; current: 0 | 1 | 2 }) {
  const t = TEACHER_TEXT[lang].plan;
  return (
    <nav aria-label={t.label} className="border-b border-line print:hidden" data-plan-steps>
      <ol className="flex flex-wrap gap-x-7">
        {t.steps.map((name, i) => (
          <li key={name}>
            <Link
              href={lang === "en" ? `${PATHS[i]}?lang=en` : PATHS[i]!}
              aria-current={i === current ? "step" : undefined}
              className={`flex min-h-11 items-center gap-1.5 border-b-[3px] no-underline ${i === current ? "border-teal font-bold text-ink" : "border-transparent font-semibold text-muted hover:text-ink"}`}
            >
              {i + 1}. {name}
              {i === 0 && <span className="text-sm font-normal text-muted">({t.optional})</span>}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
