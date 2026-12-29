import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";

/** Checking the class first is useful, never required. */
export default function ReadinessLink({ lang }: { lang: Lang }) {
  return (
    <Link href={lang === "en" ? "/readiness?lang=en" : "/readiness"} className="mt-1 inline-flex min-h-11 items-center font-semibold text-leaf underline" data-to-readiness>
      {TEACHER_TEXT[lang].readiness}
    </Link>
  );
}
