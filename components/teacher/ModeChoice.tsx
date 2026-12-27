import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { PROJECT_TEXT } from "@/lib/i18n/project";

const MODES = [
  { id: "project", path: "/project" },
  { id: "lesson", path: "/create" },
] as const;

/** Project & Lesson Builder: two ways to plan. Neither is required before the other. */
export default function ModeChoice({ lang, current }: { lang: Lang; current: "lesson" | "project" }) {
  const t = PROJECT_TEXT[lang];
  return (
    <nav aria-label={t.builder} className="mb-5 print:hidden" data-modes>
      <p className="mb-2 font-bold text-leaf">{t.builder}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {MODES.map((m) => (
          <li key={m.id}>
            <Link
              href={lang === "en" ? `${m.path}?lang=en` : m.path}
              aria-current={m.id === current ? "true" : undefined}
              className={`block h-full border-l-[6px] px-4 py-2.5 no-underline ${m.id === current ? "border-teal bg-white text-ink" : "border-line text-ink hover:border-teal"}`}
              data-mode={m.id}
            >
              <span className="block text-lg font-bold">{t.modes[m.id][0]}</span>
              <span className="block text-sm text-muted">{t.modes[m.id][1]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
