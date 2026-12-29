import type { Lang } from "@/lib/i18n";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { ArrangementId } from "@/lib/mobilise";
import type { SceneId } from "@/lib/scenes";
import { Frame32, noteOf } from "../Photo";

export const PATHWAYS = [
  { id: "expertToSchool", scene: "connect-3" },
  { id: "schoolToExpert", scene: "connect-5" },
  { id: "remote", scene: "connect-1" },
] as const satisfies readonly { id: ArrangementId; scene: SceneId }[];

/** Three ways to work with an expert, and a fourth: none. No plan needs an expert. */
export default function Pathways({ lang, value, onChange }: { lang: Lang; value: ArrangementId | null; onChange: (value: ArrangementId | null) => void }) {
  const t = PLAN_TEXT[lang].connect;
  return (
    <div data-pathways>
      <ul className="grid gap-3 sm:grid-cols-3 sm:gap-5">
        {PATHWAYS.map((p) => (
          <li key={p.id}>
            <button type="button" aria-pressed={value === p.id} onClick={() => onChange(p.id)} className={`grid h-full w-full grid-cols-[6.5rem_1fr] content-start border-t-[6px] text-left sm:flex sm:flex-col ${value === p.id ? "border-teal bg-brand-soft" : "border-edge bg-white hover:border-teal"}`} data-pathway={p.id}>
              <Frame32 lang={lang} id={p.scene} sizes="(min-width: 40rem) 22rem, 100vw" className="row-span-3 h-full w-full max-sm:aspect-auto sm:h-auto" />
              <span className="px-4 pt-3 text-lg font-bold leading-snug max-sm:col-start-2">{t.modes[p.id][0]}</span>
              <span className="px-4 text-sm text-muted max-sm:col-start-2">{t.modes[p.id][1]}</span>
              <span className={`mt-auto px-4 pb-3 pt-1 font-bold max-sm:col-start-2 ${value === p.id ? "text-leaf" : "text-muted"}`}>{value === p.id ? `✓ ${t.chosen}` : t.choose}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={`mt-4 flex min-h-14 w-full flex-wrap items-center gap-x-3 border-l-[6px] px-4 py-2 text-left ${value === null ? "border-teal bg-brand-soft" : "border-edge bg-white hover:border-teal"}`} data-pathway="none">
        <strong>{value === null && "✓ "}{t.none}</strong> {t.noneText}
      </button>
      <p className="mt-2 text-sm text-muted">{noteOf(lang, ["connect-3"])}</p>
    </div>
  );
}
