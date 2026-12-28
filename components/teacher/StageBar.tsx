import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { placeOf, STAGE_PATHS } from "@/lib/teacher";

/** Which pillar a page belongs to, and where it sits in teaching. No stage has to be finished before another. */
export default function StageBar({ lang, path }: { lang: Lang; path: string }) {
  const place = placeOf(path);
  if (!place) return null;
  const t = TEACHER_TEXT[lang];
  const pillar = t.actions[place.pillar];
  return (
    <div className="border-t border-line" data-stage-bar={place.stage}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-1 px-6 pb-3 pt-2.5">
        <p className="flex flex-wrap items-baseline gap-x-3" data-pillar={place.pillar}>
          <span className="font-display text-2xl font-semibold tracking-wide text-leaf sm:text-3xl">{pillar.word}</span>
          <span className="font-semibold text-muted">{pillar.service}</span>
        </p>
        <nav aria-label={t.stages.label} className="w-full lg:w-[30rem]">
          <ol className="grid grid-cols-4 gap-2">
            {STAGE_PATHS.map((p, i) => (
              <li key={p}>
                <Link href={lang === "en" ? `${p}?lang=en` : p} aria-current={i === place.stage ? "step" : undefined} className={`flex min-h-11 flex-col justify-end gap-1.5 text-[0.8rem] no-underline sm:text-base ${i === place.stage ? "font-bold text-ink" : "font-medium text-muted hover:text-ink"}`} data-stage={i}>
                  {t.stages.names[i]}
                  <span aria-hidden="true" className={`block h-1 ${i <= place.stage ? "bg-teal" : "bg-line"}`} />
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
