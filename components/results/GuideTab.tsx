import type { Dictionary } from "@/lib/i18n";
import { totalMinutes } from "@/lib/results";
import type { Lesson } from "@/lib/schema";
import { youtubeSearchUrl } from "@/lib/video";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import { EnrichmentCard } from "./AdaptedCard";
import ProgrammeCard from "./ProgrammeCard";
import ChallengeCard from "./ChallengeCard";
import VisualGuide from "./VisualGuide";
import { Card, List } from "./ui";

// Follows mockups/guide.html (editing and regenerating arrive in T10).
export default function GuideTab({
  lesson,
  t,
  videosNeedInternet,
}: {
  lesson: Lesson;
  t: Dictionary["results"];
  /** Standalone copy: show the search terms as text with this note, because links cannot open offline. */
  videosNeedInternet?: string;
}) {
  const mins = lesson.teachingSequence.map((s) => s.minutes);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        {t.total}: {mins.join(" + ")} = <strong className="text-ink">{totalMinutes(lesson)} {t.minutes}</strong>
      </p>

      <ProgrammeCard lesson={lesson} lang={t.lang} />
      <ChallengeCard lesson={lesson} t={t} />
      <VisualGuide lesson={lesson} t={t} />

      <ol className="flex flex-col gap-3">
        {lesson.teachingSequence.map((s) => (
          <li key={s.id} className="rounded-lg border border-line bg-white p-6 print:break-inside-avoid">
            <p className="flex items-baseline gap-3">
              <span className="rounded-full bg-brand px-3 py-0.5 text-sm font-semibold text-white">
                {s.minutes} {t.minutes}
              </span>
              <span className="text-lg font-semibold">{s.name}</span>
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-muted">{t.teacher}</p>
                <List items={s.teacherActions} className="text-sm" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-muted">{t.students}</p>
                <List items={s.studentActions} className="text-sm" />
              </div>
            </div>
          </li>
        ))}
      </ol>

      {lesson.enrichment && <EnrichmentCard x={lesson.enrichment} lang={t.lang} />}
      {lesson.manual && <Card title={PLAN_TEXT[t.lang].final.manual}><List items={lesson.manual} className="text-sm" /></Card>}

      <div className="grid gap-4 md:grid-cols-2">
        <Card title={t.materials}>
          <List items={lesson.materialsPreparation.materials} className="text-sm" />
          <p className="mt-3 text-xs font-semibold text-muted">{t.preparation}</p>
          <List items={lesson.materialsPreparation.preparation} className="text-sm" />
          <p className="mt-3 text-xs font-semibold text-muted">{t.safety}</p>
          <List items={lesson.materialsPreparation.safety} className="text-sm" />
        </Card>

        <Card title={t.differentiation}>
          <p className="text-xs font-semibold text-muted">{t.support}</p>
          <List items={lesson.differentiation.support} className="text-sm" />
          <p className="mt-3 text-xs font-semibold text-muted">{t.extension}</p>
          <List items={lesson.differentiation.extension} className="text-sm" />
        </Card>

        {lesson.crossCurricularStem.length > 0 && (
          <Card title={t.stem}>
            <ul className="flex flex-col gap-1 text-sm">
              {lesson.crossCurricularStem.map((s, sIndex) => (
                <li key={sIndex}>
                  <strong>{s.subject}</strong> · {s.link}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {lesson.videoSearchTerms.length > 0 && (
          <Card title={t.videos.title}>
            {videosNeedInternet && <p className="mb-2 text-sm text-muted">{videosNeedInternet}</p>}
            <ul className="flex flex-col gap-2 text-sm">
              {lesson.videoSearchTerms.map((term, termIndex) => (
                <li key={termIndex}>
                  {videosNeedInternet ? (
                    <>“{term}”</>
                  ) : (
                      <a
                        href={youtubeSearchUrl(term)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-brand underline"
                      >
                        {t.videos.search}: “{term}” ↗
                      </a>
                  )}
                </li>
              ))}
            </ul>
            {!videosNeedInternet && <p className="mt-3 text-xs text-muted">{t.videos.note}</p>}
          </Card>
        )}

        <Card title={t.homework}>
          <List items={lesson.homeworkExtension.homework} className="text-sm" />
          {lesson.homeworkExtension.extension.length > 0 && (
            <>
              <p className="mt-3 text-xs font-semibold text-muted">{t.extensionActivities}</p>
              <List items={lesson.homeworkExtension.extension} className="text-sm" />
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
