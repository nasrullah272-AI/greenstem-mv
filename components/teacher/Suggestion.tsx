import type { Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { FormValues } from "@/lib/form";
import type { ArrangementId } from "@/lib/mobilise";
import { matchOrganisations, type Need } from "@/lib/opportunities";
import { Contact } from "./ConnectPanel";

/** The first organisation and activity that fit a need and a way of working. Real ones come first. */
export function suggestionFor(need: Need | null, mode: ArrangementId) {
  for (const o of need ? matchOrganisations(need) : []) {
    const p = o.opportunities.find((x) => x.mode === mode);
    if (p) return { o, p };
  }
  return null;
}

/** GreenSTEM's one suggestion for the way of working just chosen: who, what students do, and how to ask. Nothing more to choose. */
export default function Suggestion({ lang, need, mode, expertise, classInfo }: { lang: Lang; need: Need | null; mode: ArrangementId; expertise: string; classInfo: Pick<FormValues, "form"> | null }) {
  const t = PLAN_TEXT[lang].connect;
  const found = suggestionFor(need, mode);
  return (
    <section className="grid items-start gap-x-10 gap-y-5 border-t-[6px] border-teal bg-white p-5 lg:grid-cols-2" aria-live="polite" data-suggestion={found?.o.id ?? "general"}>
      <div>
        <h2 className="text-2xl">{found ? found.o.name[lang] : expertise}</h2>
        {found && <p>{found.o.why[lang]}. <strong className={found.o.kind === "real" ? "text-leaf" : "text-ochre"}>{found.o.kind === "real" ? t.real : t.invented}</strong></p>}
        <h3 className="mt-4 font-sans text-lg font-bold">{t.activity}</h3>
        <p className="text-lg">{found ? found.p.what[lang] : ADAPT_TEXT[lang].manual[mode]}</p>
        {found && <p className="mt-1 text-muted">{found.p.duration.text[lang]}</p>}
      </div>
      <div>
        <h3 className="mb-2 font-sans text-lg font-bold">{t.how}</h3>
        {found ? <Contact key={found.p.id} lang={lang} need={need!} o={found.o} p={found.p} classInfo={classInfo} /> : <p data-no-candidates>{t.generic}</p>}
      </div>
    </section>
  );
}
