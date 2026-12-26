import type { ReactNode } from "react";
import { format, type Dictionary } from "@/lib/i18n";
import { stageName, stagesMinutes } from "@/lib/results";
import type { Lesson } from "@/lib/schema";
import { Badge, Card, List } from "./ui";

/** The STEM challenge, for the teacher (SPEC 18.10). Shown and printed with the teaching guide, never with the worksheet. */
export default function ChallengeCard({ lesson, t }: { lesson: Lesson; t: Dictionary["results"] }) {
  const c = lesson.challenge;
  if (!c) return null;
  const s = t.challenge;
  const part = (title: string, body: ReactNode) => (
    <div className="print:break-inside-avoid">
      <h3 className="text-xs font-semibold text-muted">{title}</h3>
      {body}
    </div>
  );
  const list = (items: string[]) => <List items={items} className="text-sm" />;
  const steps = (items: string[]) => (
    <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ol>
  );
  return (
    <section className="flex flex-col gap-4" data-challenge>
      <Card title={s.title} long>
        <p className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{s.pathways[c.pathway]}</Badge>
          <span className="text-xs text-muted">{s.pathwayNote}</span>
        </p>
        <p className="mt-3 text-lg font-semibold">{c.drivingQuestion}</p>
        <p className="mt-2 text-sm">{c.brief}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {c.constraints && part(s.constraints, list(c.constraints))}
          {c.designOptions &&
            part(
              s.designOptions,
              <>
                {list(c.designOptions.map((o) => `${o.name}: ${o.description}`))}
                <p className="mt-1 text-xs text-muted">{s.notAnswers}</p>
              </>,
            )}
          {part(s.hypothesis, <p className="text-sm">{c.hypothesis}</p>)}
          {part(
            s.fairTest,
            <dl className="flex flex-col gap-1 text-sm">
              {([[s.changed, c.fairTest.changed], [s.control, c.fairTest.control], [s.measured, c.fairTest.measured], [s.keptSame, c.fairTest.keptSame.join("; ")]] as const).map(([k, v]) => (
                <div key={k}>
                  <dt className="inline font-semibold">{k}: </dt>
                  <dd className="inline">{v}</dd>
                </div>
              ))}
            </dl>,
          )}
          {c.buildSteps && part(s.build, steps(c.buildSteps))}
          {part(s.test, steps(c.testSteps))}
          {c.improve && part(s.improve, <p className="text-sm">{c.improve}</p>)}
          {part(s.limits, list(c.limits))}
        </div>
      </Card>
      {(c.sessions || c.shortVersion) && (
        <Card title={s.timing}>
          <div className="grid gap-4 md:grid-cols-2">
            {c.sessions &&
              part(
                s.sessions,
                list(c.sessions.map((x) => `${x.title} (${stagesMinutes(lesson, x.stageIds)} ${t.minutes}): ${x.stageIds.map((id) => stageName(lesson, id)).join(", ")}`)),
              )}
            {c.shortVersion &&
              part(
                format(s.shortVersion, { minutes: c.shortVersion.minutes.reduce((a, b) => a + b, 0) }),
                <>
                  <p className="text-sm">{lesson.teachingSequence.map((x, i) => `${x.name} ${c.shortVersion!.minutes[i]}`).join(" · ")}</p>
                  {list(c.shortVersion.changes)}
                </>,
              )}
          </div>
        </Card>
      )}
      <Card
        title={
          <span className="flex flex-wrap items-center gap-2">
            {s.guidance} <Badge tone="sample">{s.teacherOnly}</Badge>
          </span>
        }
      >
        {list(c.teacherGuidance)}
        <p className="mt-3 text-xs text-muted">{s.checksNote}</p>
      </Card>
    </section>
  );
}
