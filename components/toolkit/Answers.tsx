import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";

/** One question, two answers: what stronger thinking looks like in ordinary student work. Invented examples. */
export default function Answers({ lang }: { lang: Lang }) {
  const t = PBD_TEXT[lang].evidence;
  return (
    <div data-answers>
      <p className="font-bold">{t.question}</p>
      <div className="mt-3 grid gap-5 sm:grid-cols-[2fr_3fr]">
        {([[t.before, t.beforeText], [t.after, t.afterText]] as const).map(([k, v]) => (
          <div key={k} className="border-t-4 border-teal pt-2">
            <p className="font-bold">{k}</p>
            <p className="font-display text-lg leading-snug">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">{PBD_TEXT[lang].illustrative}</p>
    </div>
  );
}
