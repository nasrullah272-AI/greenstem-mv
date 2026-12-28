import type { Lang } from "@/lib/i18n";
import { CONNECT_TEXT } from "@/lib/i18n/connect";
import type { ArrangementId } from "@/lib/mobilise";
import type { SceneId } from "@/lib/scenes";
import { Frame32, noteOf } from "../Photo";

export const PATHWAYS = [
  { id: "expertToSchool", scene: "connect-3" },
  { id: "schoolToExpert", scene: "connect-5" },
  { id: "remote", scene: "connect-1" },
] as const satisfies readonly { id: ArrangementId; scene: SceneId }[];

/** Three ways to work with an expert. The teacher picks one, or none; no project needs them all. */
export default function Pathways({ lang, value, onChange }: { lang: Lang; value: ArrangementId | null; onChange: (value: ArrangementId | null) => void }) {
  const t = CONNECT_TEXT[lang];
  return (
    <section aria-labelledby="pathways-title" data-pathways>
      <h2 id="pathways-title" className="font-sans text-lg font-bold">
        {t.pathTitle}
      </h2>
      <p className="mt-0.5 max-w-3xl text-muted">{t.pathNote}</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3 sm:gap-5">
        {PATHWAYS.map((p) => (
          <li key={p.id}>
            <button type="button" aria-pressed={value === p.id} onClick={() => onChange(value === p.id ? null : p.id)} className={`grid h-full w-full grid-cols-[6.5rem_1fr] content-start border-t-[6px] bg-white text-left sm:flex sm:flex-col ${value === p.id ? "border-teal" : "border-edge hover:border-teal"}`} data-pathway={p.id}>
              <Frame32 lang={lang} id={p.scene} sizes="(min-width: 40rem) 22rem, 100vw" className="row-span-3 h-full w-full max-sm:aspect-auto" />
              <span className="px-4 max-sm:col-start-2 pt-3 text-lg font-bold leading-snug">{t.modes[p.id]}</span>
              <span className="px-4 max-sm:col-start-2 pb-3 text-sm text-muted">{t.pathText[p.id]}</span>
              <span className={`mt-auto px-4 max-sm:col-start-2 pb-3 text-sm font-bold ${value === p.id ? "text-leaf" : "text-muted"}`}>{value === p.id ? `✓ ${t.pathOn}` : t.pathOff}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">{noteOf(lang, ["connect-3"])}</p>
    </section>
  );
}
