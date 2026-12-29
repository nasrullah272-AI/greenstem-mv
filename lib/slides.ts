/**
 * Teaching slides built from the lesson object (SPEC 5.2), with no extra AI call.
 * Used by slide mode, the landscape PDF and the PowerPoint download.
 *
 * Slides are what students see, so they never carry teacher answers, rubric
 * descriptors, the challenge's teacher guidance or the option-by-option analysis
 * (weighing the options is the students' task). Teacher actions go in the notes, which students do not see.
 */
import { ADDED } from "./adapt";
import type { Dictionary, Lang } from "./i18n";
import { PLAN_TEXT } from "./i18n/plan";
import { labelLine, lessonLabelText, type LessonLabel } from "./labels";
import { optionStatus, studentWorksheet } from "./results";
import type { AnswerSpace, Lesson, LessonInput } from "./schema";
import { drawVisual, type StudentVisual } from "./visuals";

export type Slide = {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  notes: string[];
  /** A drawing, by name. Only student visuals have a type that fits here. */
  visual?: { name: StudentVisual; lang: Lang };
  /** An empty table students copy or complete. */
  table?: Extract<AnswerSpace, { kind: "table" }>;
  /** What the lesson and its curriculum record are; shown on every slide. */
  label: string;
};

export function buildSlides(lesson: Lesson, input: LessonInput, t: Dictionary, label: LessonLabel): Slide[] {
  const r = t.results;
  const s = r.slides;
  const c = lesson.curriculum;
  const d = lesson.decisionMaking;
  const sheet = studentWorksheet(lesson);
  const ch = lesson.challenge;
  const x = r.challenge;
  const lang = r.lang;
  const at = (place: string) => lesson.visuals?.slides.find((v) => v.at === place)?.name;
  const visual = (place: string) => {
    const name = at(place);
    return name ? { visual: { name, lang } } : {};
  };
  /** A slide that is only a drawing. */
  const drawn = (id: string): Omit<Slide, "label">[] => {
    const name = at(id);
    return name ? [{ id, title: drawVisual(name, lang, "slide").title, bullets: [], notes: [], visual: { name, lang } }] : [];
  };
  /** Steps as pictures when there is a drawing, with the full words in the teacher's notes; as text when there is not. */
  const words = (place: string, bullets: string[]) => (at(place) ? { bullets: [], notes: bullets, ...visual(place) } : { bullets, notes: [] });
  const table = sheet.sections.map((sec) => sec.space).find((sp) => sp?.kind === "table");

  // A lesson with a challenge shows how to do it, in the order of the lesson: students set up safely and
  // run the matched test first, then design and write a hypothesis before testing their change.
  const howTo: Omit<Slide, "label">[] = ch
    ? [
        {
          id: "fair-test",
          title: x.fairTest,
          bullets: [
            `${x.changed}: ${ch.fairTest.changed}`,
            `${x.control}: ${ch.fairTest.control}`,
            `${x.measured}: ${ch.fairTest.measured}`,
            `${x.keptSame}: ${ch.fairTest.keptSame.join("; ")}`,
          ],
          notes: [],
        },
        ...drawn("setup"),
        { id: "safety", title: r.safety, bullets: lesson.materialsPreparation.safety, notes: [] },
        ...(ch.buildSteps ? [{ id: "build", title: x.build, ...words("build", ch.buildSteps) }] : []),
        ...drawn("thermometer"),
        { id: "test", title: x.test, ...words("test", ch.testSteps) },
        ...(table ? [{ id: "record", title: r.visuals.record, bullets: [], notes: [], table }] : []),
        ...(ch.designOptions
          ? [{ id: "design", title: x.designOptions, subtitle: x.notAnswers, ...words("design", ch.designOptions.map((o) => `${o.name}: ${o.description}`)) }]
          : []),
        { id: "hypothesis", title: x.hypothesis, bullets: [ch.hypothesis], notes: [] },
      ]
    : [];

  // The programme records students interpret first, one to a slide, each with its own label.
  const given: Omit<Slide, "label">[] = sheet.sections.flatMap((sec) => sec.records ?? []).map((g, i) => ({
    id: `given-${i + 1}`,
    title: g.title,
    subtitle: g.label,
    bullets: g.rows.map((row) => `${row[0]}: ${row.slice(1).map((v, j) => `${g.columns[j + 1]} ${v}`).join("; ")}`),
    notes: [],
  }));

  /** What the teacher's equipment and expert choices add to a stage, on a slide of its own so that nothing is crowded out. */
  const chosenFor = (stage: Lesson["teachingSequence"][number]): Omit<Slide, "label">[] => {
    const added = stage.studentActions.filter((a) => ADDED.test(a));
    return added.length ? [{ id: `added-${stage.id}`, title: stage.name, subtitle: [...new Set(added.map((a) => ADDED.exec(a)![1]!))].join(" · "), bullets: added, notes: stage.teacherActions.filter((a) => ADDED.test(a)) }] : [];
  };
  const e = lesson.enrichment;
  const f = PLAN_TEXT[lang].final;
  const visit: Omit<Slide, "label">[] = e ? [
    { id: "visit-before", title: f.before, subtitle: e.title, bullets: e.before, notes: [e.time] },
    { id: "visit-during", title: f.during, subtitle: e.title, bullets: e.during, notes: [e.instead] },
    { id: "visit-after", title: f.after, subtitle: e.title, bullets: e.after, notes: [] },
  ] : [];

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
      ...visual("title"),
    },
    { id: "objectives", title: s.objectives, bullets: lesson.objectives, notes: [] },
    { id: "success", title: s.success, bullets: lesson.successCriteria, notes: [] },
    ...(ch ? [{ id: "challenge", title: x.title, subtitle: ch.drivingQuestion, bullets: [ch.brief, ...(ch.constraints ?? [])], notes: [x.pathways[ch.pathway]] }] : []),
    ...lesson.teachingSequence.flatMap((stage) => [{
      id: `stage-${stage.id}`,
      title: stage.name,
      subtitle: `${stage.minutes} ${r.minutes}`,
      bullets: stage.studentActions.filter((a) => !ADDED.test(a)),
      notes: stage.teacherActions,
      ...visual(`stage-${stage.id}`),
    }, ...chosenFor(stage), ...(stage.id === "engage" ? given : stage.id === "explore" ? howTo : stage.id === "explain" ? drawn("concept") : [])]),
    ...(ch ? [{ id: "limits", title: x.limits, bullets: ch.limits, notes: [] }] : []),
    {
      id: "decision",
      title: r.decisionTask,
      subtitle: d.question,
      bullets: [d.context, ...d.options.map((o) => (ch ? `${o.name} (${x.status[optionStatus(lesson, o)!]})` : o.name))],
      notes: [`${r.scienceBridge}: ${lesson.scienceBridge}`, r.teacherNote, ...(ch ? [x.evidenceNote] : [])],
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
      // A challenge worksheet is too long to project: the slide lists its parts.
      bullets: ch ? sheet.sections.map((sec) => sec.heading) : sheet.sections.flatMap((sec) => sec.prompts.map((p) => `${sec.heading}: ${p}`)),
      notes: [],
    },
    {
      id: "homework",
      title: s.homework,
      bullets: [...lesson.homeworkExtension.homework, ...lesson.homeworkExtension.extension],
      notes: [],
    },
    ...visit,
  ];
  const line = labelLine(label, lesson, r);
  return slides.map((slide) => ({ ...slide, label: line }));
}
