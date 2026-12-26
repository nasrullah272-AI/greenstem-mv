/**
 * Plain-text versions of each printable part, for "Salin teks" / "Copy text"
 * (F09). Built from the same lesson object as the screens. The worksheet text
 * comes only from studentWorksheet(), so answers cannot be copied onto it.
 */
import { competencyName } from "./esd";
import type { Dictionary, Lang } from "./i18n";
import { stageName, studentWorksheet, totalMinutes } from "./results";
import { lessonLabelText, labelLine, type LessonLabel } from "./labels";
import type { Lesson } from "./schema";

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
      s.prompts.forEach((p, i) => push(`${i + 1}. ${p}`, ...Array(Math.min(s.responseLines, 4)).fill("____________________________________________")));
    }
    return lines.join("\n");
  }

  push(lesson.title, lessonLabelText(label, t).short, labelLine(label, lesson, t), "");

  if (part === "summary") {
    push(`${t.curriculum.toUpperCase()}`, `${c.contentStandardCode} ${c.contentStandardText}`, `${c.learningStandardCode} ${c.learningStandardText}`, t.records[c.validationStatus].note, "");
    push(t.objectives.toUpperCase(), ...bullets(lesson.objectives), ...bullets(lesson.successCriteria), "");
    push(`${t.sequence.toUpperCase()} · ${totalMinutes(lesson)} ${t.minutes}`);
    push(...lesson.teachingSequence.map((s) => `• ${s.name}: ${s.minutes} ${t.minutes}`), "");
    push(t.decisionTask.toUpperCase(), lesson.decisionMaking.question, "");
    push(t.competencies.toUpperCase());
    push(...lesson.esdCompetencies.map((e) => `• ${competencyName(e.id, lang)} (${stageName(lesson, e.stageId)}): ${e.evidence}`));
    push(`${t.scienceBridge}: ${lesson.scienceBridge}`);
    push(`${t.sdgs}: ${lesson.esdSdgAlignment.sdgs.map((s) => `SDG ${s.target}`).join(", ")}`, "");
    push(t.materials.toUpperCase(), ...bullets(lesson.materialsPreparation.materials), `${t.safety}:`, ...bullets(lesson.materialsPreparation.safety), "");
    push(`${t.prepTime}: ${lesson.estimatedPreparationMinutes} ${t.minutes} (${t.estimate})`);
  }

  if (part === "guide") {
    push(`${t.sequence.toUpperCase()} · ${totalMinutes(lesson)} ${t.minutes}`);
    for (const s of lesson.teachingSequence) {
      push("", `${s.name} · ${s.minutes} ${t.minutes}`, `${t.teacher}:`, ...bullets(s.teacherActions), `${t.students}:`, ...bullets(s.studentActions));
    }
    push("", t.materials.toUpperCase(), ...bullets(lesson.materialsPreparation.materials));
    push(`${t.preparation}:`, ...bullets(lesson.materialsPreparation.preparation));
    push(`${t.safety}:`, ...bullets(lesson.materialsPreparation.safety));
    push("", t.differentiation.toUpperCase(), `${t.support}:`, ...bullets(lesson.differentiation.support), `${t.extension}:`, ...bullets(lesson.differentiation.extension));
    push("", t.homework.toUpperCase(), ...bullets(lesson.homeworkExtension.homework));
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
