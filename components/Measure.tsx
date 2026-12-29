"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { ASSESS_TEXT } from "@/lib/i18n/assess";
import { PROJECT_TEXT } from "@/lib/i18n/project";
import Assess from "./assess/Assess";
import ClassStart from "./assess/ClassStart";
import Report from "./assess/Report";
import { useOpenRecord } from "./assess/store";
import { useLessonState } from "./LessonState";
import ServiceHead from "./teacher/ServiceHead";
import Answers from "./toolkit/Answers";
import Downloads from "./toolkit/Downloads";
import { usePlan } from "./usePlan";

/**
 * MEASURE (SPEC 18.32): a class list, one TP for each student, and a report. The teacher decides; the ESD descriptions help
 * and give no score. Names and records stay on this device.
 */
export default function Measure({ lang }: { lang: Lang }) {
  const t = ASSESS_TEXT[lang];
  const plan = usePlan(lang);
  const { current } = useLessonState();
  const open = useOpenRecord();
  const [report, setReport] = useState(false);
  const wouldLose = open !== null && !open.saved && !open.record.example;
  useEffect(() => {
    if (!wouldLose) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [wouldLose]);
  const show = (value: boolean) => { setReport(value); window.scrollTo(0, 0); };
  if (open && report) return <Report lang={lang} record={open.record} saved={open.saved} onBack={() => show(false)} />;
  const subjectTopic = current?.lesson.curriculum.topicTitle.replace(/^\[[^\]]*\]\s*/, "");
  const topic = plan.kind === "lesson" ? `${subjectTopic} · ${plan.title}` : `${PROJECT_TEXT[lang].facts[2]!.value.split(",")[0]}${plan.title ? ` · ${plan.title}` : ""}`;
  return (
    <div className="flex flex-col gap-7">
      <ServiceHead lang={lang} pillar="measure" brand="PBD–ESD" title={t.title} />
      {open
        ? <Assess lang={lang} record={open.record} cut={open.cut ?? 0} picks={plan.picks} onReport={() => show(true)} />
        : <ClassStart lang={lang} topic={topic} form={plan.kind === "lesson" ? current!.input.form : 2} />}
      {!open && (
        <details className="border-y border-line" data-references>
          <summary className="min-h-12 cursor-pointer py-3 text-lg font-bold text-leaf underline">{t.references}</summary>
          <div className="grid max-w-4xl gap-7 pb-5"><Downloads lang={lang} /><Answers lang={lang} /></div>
        </details>
      )}
    </div>
  );
}
