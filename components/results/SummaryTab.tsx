import type { Dictionary, Lang } from "@/lib/i18n";
import { competencyName } from "@/lib/esd";
import { stageName, totalMinutes } from "@/lib/results";
import type { Lesson } from "@/lib/schema";
import Link from "next/link";
import { format } from "@/lib/i18n";
import { Badge, Card, List } from "./ui";

// Follows mockups/summary.html: a one-page overview derived from the lesson object.
export default function SummaryTab({
  lesson,
  lang,
  t,
  sampleLabel,
  onOpenDecision,
  kit,
}: {
  lesson: Lesson;
  lang: Lang;
  t: Dictionary["results"];
  sampleLabel: string;
  onOpenDecision: () => void;
  /** T12 demo: the secretariat kit for this topic, if there is one. */
  kit?: { name: string; href: string } | null;
}) {
  const c = lesson.curriculum;
  const total = totalMinutes(lesson);
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card title={t.curriculum} className="md:col-span-2">
        {c.validationStatus === "sample" && (
          <p className="mb-3">
            <Badge tone="sample">{sampleLabel}</Badge>
          </p>
        )}
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-muted">{t.contentStandard}</dt>
            <dd className="font-mono text-sm font-semibold">{c.contentStandardCode}</dd>
            <dd className="text-sm">{c.contentStandardText}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-muted">{t.learningStandard}</dt>
            <dd className="font-mono text-sm font-semibold">{c.learningStandardCode}</dd>
            <dd className="text-sm">{c.learningStandardText}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">{t.records[c.validationStatus].note}</p>
      </Card>

      <Card title={t.objectives}>
        <List items={lesson.objectives} />
        <ul className="mt-3 flex flex-col gap-1 text-sm">
          {lesson.successCriteria.map((s, sIndex) => (
            <li key={sIndex} className="rounded-lg bg-brand-soft px-3 py-2">
              {s}
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t.decisionTask}>
        <p className="text-sm">{lesson.decisionMaking.context}</p>
        <p className="mt-2 font-medium">{lesson.decisionMaking.question}</p>
        <p className="mt-3 flex flex-wrap gap-2">
          {(["environmental", "social", "economic"] as const).map((d, dIndex) => (
            <Badge key={dIndex} tone="brand">
              {t.dimensions[d]}
            </Badge>
          ))}
        </p>
        <button type="button" onClick={onOpenDecision} className="mt-3 text-sm font-semibold text-brand underline">
          {t.seeDecision} →
        </button>
      </Card>

      <Card title={`${t.sequence} · ${total} ${t.minutes}`} className="md:col-span-2">
        <div className="flex overflow-hidden rounded-lg text-xs" aria-hidden="true">
          {lesson.teachingSequence.map((s, i) => (
            <div
              key={s.id}
              style={{ flexGrow: s.minutes }}
              className={`min-w-0 truncate px-2 py-2 text-white ${i % 2 ? "bg-brand/80" : "bg-brand"}`}
            >
              {s.name} {s.minutes}′
            </div>
          ))}
        </div>
        <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {lesson.teachingSequence.map((s) => (
            <li key={s.id}>
              {s.name}: {s.minutes} {t.minutes}
            </li>
          ))}
        </ol>
      </Card>

      <Card title={t.esd}>
        <p className="text-xs font-semibold text-muted">{t.competencies}</p>
        <ul className="mt-1 flex flex-col gap-2 text-sm">
          {lesson.esdCompetencies.map((e) => (
            <li key={e.id + e.stageId}>
              <strong>{competencyName(e.id, lang)}</strong> · {t.builtIn} {stageName(lesson, e.stageId)}: {e.evidence}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-semibold text-muted">{t.scienceBridge}</p>
        <p className="text-sm">{lesson.scienceBridge}</p>
        <p className="mt-3 text-xs font-semibold text-muted">{t.sdgs}</p>
        <ul className="text-sm">
          {lesson.esdSdgAlignment.sdgs.map((s) => (
            <li key={s.target}>
              <strong>SDG {s.target}</strong> · {s.activity}
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t.materials}>
        <List items={lesson.materialsPreparation.materials} className="text-sm" />
        <p className="mt-3 text-xs font-semibold text-muted">{t.safety}</p>
        <List items={lesson.materialsPreparation.safety} className="text-sm" />
        {kit && (
          <div className="on-dark mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-brand p-4 text-white print:hidden">
            <p className="min-w-40 flex-1 text-sm">{format(t.kitBanner, { kit: kit.name })}</p>
            <Link
              href={kit.href}
              className="inline-flex min-h-11 items-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-brand hover:bg-brand-soft"
            >
              {t.kitButton}
            </Link>
          </div>
        )}
      </Card>

      <Card title={t.assessmentOverview} className="md:col-span-2">
        <ul className="flex flex-col gap-1 text-sm">
          {lesson.formativeAssessment.map((f, fIndex) => (
            <li key={fIndex}>
              <strong>{stageName(lesson, f.stageId)}</strong> · {f.method}. {t.lookFor}: {f.lookFor}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          {t.prepTime}: <strong>{lesson.estimatedPreparationMinutes} {t.minutes}</strong> ({t.estimate})
        </p>
      </Card>
    </div>
  );
}
