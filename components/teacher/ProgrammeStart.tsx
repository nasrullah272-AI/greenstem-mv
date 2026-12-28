"use client";

import { useRouter } from "next/navigation";
import { THEMES } from "@/lib/data-schema";
import { initialValues, type FormLimits, type Theme } from "@/lib/form";
import { dictionary, type Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { useJourney } from "../JourneyState";

/** From a school programme to the lesson form: the teacher picks its theme, and the form opens with it chosen. */
export default function ProgrammeStart({ lang, limits }: { lang: Lang; limits: FormLimits }) {
  const t = TEACHER_TEXT[lang].programme;
  const { journey, setClass } = useJourney();
  const router = useRouter();
  const pick = (theme: Theme) => {
    setClass({ ...(journey.classInfo ?? initialValues(lang, limits)), theme });
    router.push(lang === "en" ? "/create?lang=en" : "/create");
  };
  return (
    <div data-programme>
      <h1 className="text-4xl">{t.name}</h1>
      <p className="mt-2 max-w-3xl text-lg text-muted">{t.text}</p>
      <h2 className="mt-8 font-sans text-xl font-bold">{t.which}</h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {THEMES.map((x) => (
          <li key={x}>
            <button type="button" onClick={() => pick(x)} className="min-h-16 w-full border-[1.5px] border-edge bg-white px-4 text-lg font-bold hover:border-teal" data-theme={x}>
              {dictionary(lang).create.themeOptions[x]}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-3xl text-muted">{t.next}</p>
    </div>
  );
}
