/**
 * Teaching slides built from the lesson object (SPEC 5.2), with no extra AI call.
 * Used by slide mode, the landscape PDF and the PowerPoint download.
 *
 * Slides are what students see, so they never carry teacher answers, rubric
 * descriptors or the option-by-option analysis (weighing the options is the
 * students' task). Teacher actions go in the notes, which students do not see.
 */
import type { Dictionary } from "./i18n";
import { labelLine, lessonLabelText, type LessonLabel } from "./labels";
import { studentWorksheet } from "./results";
import type { Lesson, LessonInput } from "./schema";

export type Slide = {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  notes: string[];
  /** What the lesson and its curriculum record are; shown on every slide. */
  label: string;
};

export function buildSlides(lesson: Lesson, input: LessonInput, t: Dictionary, label: LessonLabel): Slide[] {
  const r = t.results;
  const s = r.slides;
  const c = lesson.curriculum;
  const d = lesson.decisionMaking;
  const sheet = studentWorksheet(lesson);

  const slides: Omit<Slide, "label">[] = [
    {
      id: "title",
      title: lesson.title,
      subtitle: `${r.form} ${input.form} · ${c.topicTitle} · ${input.durationMinutes} ${r.minutes}`,
      bullets: [],
      notes: [
        lessonLabelText(label, r).short,
        `${c.learningStandardCode} ${c.learningStandardText}`,
        ...(c.validationStatus === "sample" ? [t.create.sampleLabel] : []),
      ],
    },
    { id: "objectives", title: s.objectives, bullets: lesson.objectives, notes: [] },
    { id: "success", title: s.success, bullets: lesson.successCriteria, notes: [] },
    ...lesson.teachingSequence.map((stage) => ({
      id: `stage-${stage.id}`,
      title: stage.name,
      subtitle: `${stage.minutes} ${r.minutes}`,
      bullets: stage.studentActions,
      notes: stage.teacherActions,
    })),
    {
      id: "decision",
      title: r.decisionTask,
      subtitle: d.question,
      bullets: [d.context, ...d.options.map((o) => o.name)],
      notes: [`${r.scienceBridge}: ${lesson.scienceBridge}`, r.teacherNote],
    },
    {
      id: "weigh",
      title: s.decide,
      bullets: [
        `${s.dimensionsLead}: ${r.dimensions.environmental}, ${r.dimensions.social}, ${r.dimensions.economic}`,
        ...d.evidenceRequired.map((e) => `${s.evidence}: ${e}`),
      ],
      notes: [],
    },
    { id: "think", title: s.thinkFurther, bullets: [d.systemsOrFutureQuestion, d.actionOrReflection], notes: [] },
    {
      id: "worksheet",
      title: sheet.title,
      subtitle: r.worksheet,
      bullets: sheet.sections.flatMap((sec) => sec.prompts.map((p) => `${sec.heading}: ${p}`)),
      notes: [],
    },
    {
      id: "homework",
      title: s.homework,
      bullets: [...lesson.homeworkExtension.homework, ...lesson.homeworkExtension.extension],
      notes: [],
    },
  ];
  const line = labelLine(label, lesson, r);
  return slides.map((slide) => ({ ...slide, label: line }));
}
