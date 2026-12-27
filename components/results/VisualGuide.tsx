import type { Dictionary } from "@/lib/i18n";
import type { Lesson } from "@/lib/schema";
import { drawVisual, isTeacherVisual, type VisualName } from "@/lib/visuals";
import { Badge, Card } from "./ui";
import Visual from "./Visual";

/** The activity guide in pictures, then the teacher-only diagrams, clearly apart. Part of the teaching guide only. */
export default function VisualGuide({ lesson, t }: { lesson: Lesson; t: Dictionary["results"] }) {
  const names = lesson.visuals?.guide ?? [];
  if (names.length === 0) return null;
  const v = t.visuals;
  const list = (items: VisualName[]) => (
    <div className="flex flex-col gap-6">
      {items.map((n) => (
        <div key={n} className="print:break-inside-avoid">
          <h3 className="mb-2 text-sm font-semibold">{drawVisual(n, t.lang, "print").title}</h3>
          <Visual name={n} t={t} look="print" />
        </div>
      ))}
    </div>
  );
  return (
    <>
      <Card title={v.guideTitle} long>
        {list(names.filter((n) => !isTeacherVisual(n)))}
      </Card>
      {/* On its own page, so that a page copied for students can never carry an answer. */}
      <Card
        long
        className="print:break-before-page print:break-after-page"
        title={
          <span className="flex flex-wrap items-center gap-2">
            {v.teacherTitle} <Badge tone="sample">{t.challenge.teacherOnly}</Badge>
          </span>
        }
      >
        <p className="mb-3 text-sm text-muted">{v.teacherNote}</p>
        {list(names.filter(isTeacherVisual))}
      </Card>
    </>
  );
}
