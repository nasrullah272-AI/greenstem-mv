/**
 * Plain-text versions of each printable part, for "Salin teks" / "Copy text"
 * (F09). Built from the same lesson object as the screens. The worksheet text
 * comes only from studentWorksheet(), so answers cannot be copied onto it.
 */
import { ADDED } from "./adapt";
import { competencyName } from "./esd";
import type { Dictionary, Lang } from "./i18n";
import { PLAN_TEXT } from "./i18n/plan";
import { optionStatus, stageName, studentWorksheet, totalMinutes } from "./results";
import { lessonLabelText, labelLine, type LessonLabel } from "./labels";
import type { Lesson } from "./schema";
import { drawVisual } from "./visuals";

export const PRINT_PARTS = ["summary", "guide", "worksheet", "rubric", "answers"] as const;
export type PrintPart = (typeof PRINT_PARTS)[number];

const bullets = (items: string[]) => items.map((x) => `• ${x}`);

export function partText(lesson: Lesson, part: PrintPart, t: Dictionary["results"], lang: Lang, label: LessonLabel): string {
  const c = lesson.curriculum;
  const lines: string[] = [];
  const push = (...xs: string[]) => lines.push(...xs);

  if (part === "worksheet") {
    const sheet = studentWorksheet(lesson);
    push(sheet.title, `${t.form} ${sheet.subtitle.form} · ${sheet.subtitle.topic}`, "", `${t.name}: ____________   ${t.className}: ________`, "");
    push(...bullets(sheet.instructions));
    for (const s of sheet.sections) {
      push("", s.heading);
      for (const r of s.records ?? []) push(`${r.title} (${r.label})`, r.columns.join(" | "), ...r.rows.map((x) => x.join(" | ")), "");
      const lines = s.space ? 0 : Math.min(s.responseLines, 4);
      s.prompts.forEach((p, i) => push(`${i + 1}. ${p}`, ...Array(lines).fill("____________________________________________")));
      if (s.space?.kind === "table") push(s.space.columns.join(" | "), ...s.space.rows.map((r) => `${r} |${" ______ |".repeat((s.space as { columns: string[] }).columns.length - 1)}`));
      if (s.space?.kind === "graph") push(`[${drawVisual("graph-blank", lang, "print").title}]`);
      if (s.space?.kind === "sketch") push(`[${t.visuals.sketch}: ${s.space.labels.join(", ")}]`);
    }
    return lines.join("\n");
  }

  push(lesson.title, lessonLabelText(label, t).short, labelLine(label, lesson, t), "");

  if (part === "summary") {
    push(`${t.curriculum.toUpperCase()}`, `${c.contentStandardCode} ${c.contentStandardText}`, `${c.learningStandardCode} ${c.learningStandardText}`, t.records[c.validationStatus].note, "");
    push(t.objectives.toUpperCase(), ...bullets(lesson.objectives), ...bullets(lesson.successCriteria), "");
    push(`${t.sequence.toUpperCase()} · ${totalMinutes(lesson)} ${t.minutes}`);
    push(...lesson.teachingSequence.map((s) => `• ${s.name}: ${s.minutes} ${t.minutes}`), "");
    if (lesson.adapted?.length) push(PLAN_TEXT[lang].final.added.toUpperCase(), ...bullets(lesson.adapted), "");
    push(t.decisionTask.toUpperCase(), lesson.decisionMaking.question);
    if (lesson.challenge) push(...lesson.decisionMaking.options.map((o) => `• ${o.name}: ${t.challenge.status[optionStatus(lesson, o)!]}`), t.challenge.evidenceNote);
    push("");
    push(t.competencies.toUpperCase());
    push(...lesson.esdCompetencies.map((e) => `• ${competencyName(e.id, lang)} (${stageName(lesson, e.stageId)}): ${e.evidence}`));
    push(`${t.scienceBridge}: ${lesson.scienceBridge}`);
    push(`${t.sdgs}: ${lesson.esdSdgAlignment.sdgs.map((s) => `SDG ${s.target}`).join(", ")}`, "");
    push(t.materials.toUpperCase(), ...bullets(lesson.materialsPreparation.materials), `${t.safety}:`, ...bullets(lesson.materialsPreparation.safety), "");
    push(`${t.prepTime}: ${lesson.estimatedPreparationMinutes} ${t.minutes} (${t.estimate})`);
  }

  if (part === "guide") {
    const c = lesson.challenge;
    if (c) {
      const s = t.challenge;
      push(`${s.title.toUpperCase()} · ${s.pathways[c.pathway]}`, c.drivingQuestion, c.brief);
      if (c.constraints) push(`${s.constraints}:`, ...bullets(c.constraints));
      if (c.designOptions) push(`${s.designOptions}:`, ...bullets(c.designOptions.map((o) => `${o.name}: ${o.description}`)), s.notAnswers);
      push(`${s.hypothesis}: ${c.hypothesis}`, `${s.fairTest}:`);
      push(...bullets([`${s.changed}: ${c.fairTest.changed}`, `${s.control}: ${c.fairTest.control}`, `${s.measured}: ${c.fairTest.measured}`, `${s.keptSame}: ${c.fairTest.keptSame.join("; ")}`]));
      if (c.buildSteps) push(`${s.build}:`, ...bullets(c.buildSteps));
      push(`${s.test}:`, ...bullets(c.testSteps));
      if (c.improve) push(`${s.improve}: ${c.improve}`);
      push(`${s.limits}:`, ...bullets(c.limits), `${s.guidance} (${s.teacherOnly}):`, ...bullets(c.teacherGuidance), "");
      const drawings = lesson.visuals?.guide ?? [];
      if (drawings.length > 0) push(`${t.visuals.guideTitle}:`, ...bullets(drawings.map((n) => drawVisual(n, lang, "print")).map((d) => `${d.title}: ${d.alt}`)), "");
    }
    push(`${t.sequence.toUpperCase()} · ${totalMinutes(lesson)} ${t.minutes}`);
    for (const s of lesson.teachingSequence) {
      push("", `${s.name} · ${s.minutes} ${t.minutes}`, `${t.teacher}:`, ...bullets(s.teacherActions), `${t.students}:`, ...bullets(s.studentActions));
    }
    const e = lesson.enrichment;
    const f = PLAN_TEXT[lang].final;
    if (e) push("", `LOCALCONNECT · ${e.title}`, e.time, `${f.before}:`, ...bullets(e.before), `${f.during}:`, ...bullets(e.during), `${f.after}:`, ...bullets(e.after), `${f.instead}: ${e.instead}`);
    if (lesson.manual) push("", f.manual, ...bullets(lesson.manual));
    push("", t.materials.toUpperCase(), ...bullets(lesson.materialsPreparation.materials));
    push(`${t.preparation}:`, ...bullets(lesson.materialsPreparation.preparation));
    push(`${t.safety}:`, ...bullets(lesson.materialsPreparation.safety));
    push("", t.differentiation.toUpperCase(), `${t.support}:`, ...bullets(lesson.differentiation.support), `${t.extension}:`, ...bullets(lesson.differentiation.extension));
    push("", t.homework.toUpperCase(), ...bullets(lesson.homeworkExtension.homework), ...bullets(lesson.homeworkExtension.extension.filter((x) => ADDED.test(x))));
  }

  if (part === "rubric") {
    push(t.rubric.toUpperCase(), t.pbdNote);
    for (const cr of lesson.rubric.criteria) {
      push("", cr.criterion, ...cr.levels.map((l) => `${t.level} ${l.level}: ${l.descriptor}`));
    }
  }

  if (part === "answers") {
    push(t.answers.toUpperCase(), t.teacherOnly, "");
    lesson.teacherAnswers.forEach((a, i) =>
      push(`${i + 1}. ${a.prompt}`, `${t.answer}: ${a.answer}`, `${t.reasoning}: ${a.reasoning}`, ""),
    );
  }

  return lines.join("\n").trimEnd();
}
