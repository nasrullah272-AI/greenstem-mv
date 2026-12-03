"use client";

import Link from "next/link";
import { useLessonState } from "@/components/LessonState";
import { dictionary, type Lang } from "@/lib/i18n";

/**
 * T04's results page: proves the round trip (form → server → lesson in memory).
 * T05 replaces this with the four tabs from the mockups.
 */
export default function ResultsPreview({ lang }: { lang: Lang }) {
  const { current } = useLessonState();
  const t = dictionary(lang);
  const r = t.results;
  const createHref = lang === "en" ? "/create?lang=en" : "/create";

  if (!current) {
    return (
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-paper p-6">
        <h1 className="text-2xl font-semibold">{r.emptyTitle}</h1>
        <p className="text-muted">{r.emptyText}</p>
        <Link href={createHref} className="w-fit rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:opacity-90">
          {t.create.title}
        </Link>
      </div>
    );
  }

  const { lesson } = current;
  const c = lesson.curriculum;
  return (
    <div className="mt-6 flex flex-col gap-5">
      <p role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        {r.aiDraft}
      </p>

      <h1 className="text-3xl font-semibold">{lesson.title}</h1>

      <section className="rounded-2xl border border-line p-5">
        {c.validationStatus === "sample" && (
          <p className="mb-2 w-fit rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
            {t.create.sampleLabel}
          </p>
        )}
        <p className="font-mono text-sm font-semibold">{c.learningStandardCode}</p>
        <p className="mt-1">{c.learningStandardText}</p>
        <p className="mt-2 text-xs text-muted">
          {t.create.edition}: {c.edition} · {r.curriculumNote}
        </p>
      </section>

      <section className="rounded-2xl border border-line p-5">
        <ol className="flex flex-wrap gap-2 text-sm">
          {lesson.teachingSequence.map((s) => (
            <li key={s.id} className="rounded-full bg-brand-soft px-3 py-1">
              {s.name} · {s.minutes} {r.minutes}
            </li>
          ))}
        </ol>
      </section>

      {lesson.warnings.length > 0 && (
        <ul className="text-sm text-muted">
          {lesson.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <p className="text-sm text-muted">{r.buildingNote}</p>
      <Link href={createHref} className="w-fit text-sm font-semibold text-brand underline">
        {r.newLesson}
      </Link>
    </div>
  );
}
