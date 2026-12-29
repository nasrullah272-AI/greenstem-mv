import type { Lang } from "@/lib/i18n";
import { ADAPT_TEXT } from "@/lib/i18n/adapt";
import { PLAN_TEXT } from "@/lib/i18n/plan";
import type { FormValues } from "@/lib/form";
import type { ArrangementId } from "@/lib/mobilise";
import { matchOrganisations, type Need } from "@/lib/opportunities";
import { Contact } from "./ConnectPanel";

/** Every organisation that fits a need and a way of working, with its first activity. Real ones come first. */
export function suggestionsFor(need: Need | null, mode: ArrangementId) {
  return (need ? matchOrganisations(need) : []).flatMap((o) => {
    const p = o.opportunities.find((x) => x.mode === mode);
    return p ? [{ o, p }] : [];
  });
}

type Props = { lang: Lang; need: Need | null; mode: ArrangementId; value: string | null; onChange: (organisation: string) => void; expertise: string; classInfo: Pick<FormValues, "form"> | null };

/** A short list for the way of working just chosen. The first is already picked; beside the list is how to ask. */
export default function Suggestions({ lang, need, mode, value, onChange, expertise, classInfo }: Props) {
  const t = PLAN_TEXT[lang].connect;
  const list = suggestionsFor(need, mode);
  const found = list.find((x) => x.o.id === value) ?? list[0];
  if (!found) {
    return (
      <section className="border-t-[6px] border-teal bg-white p-5" aria-live="polite" data-suggestion="general">
        <h2 className="text-2xl">{expertise}</h2>
        <p className="mt-1 text-lg">{ADAPT_TEXT[lang].manual[mode]}</p>
        <p className="mt-2 font-semibold" data-no-candidates>{t.generic}</p>
      </section>
    );
  }
  return (
    <section className="grid items-start gap-x-8 gap-y-5 border-t-[6px] border-teal bg-white p-5 lg:grid-cols-2" data-suggestion={found.o.id}>
      <fieldset className="min-w-0">
        <legend className="mb-3 font-display text-2xl font-semibold">{t.list}</legend>
        <ul className="grid gap-2.5" data-suggestions>
          {list.map(({ o, p }) => (
            <li key={o.id}>
              <label className="block cursor-pointer" data-organisation={o.id}>
                <input type="radio" name="organisation" checked={found.o.id === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
                <span className="block border-l-[6px] border-edge bg-paper px-4 py-3 peer-checked:border-teal peer-checked:bg-brand-soft peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-leaf">
                  <span className="block text-lg font-bold leading-snug">{found.o.id === o.id && "✓ "}{o.name[lang]}</span>
                  <span className="block">{p.what[lang]}</span>
                  <span className={`block text-sm font-semibold ${o.kind === "real" ? "text-leaf" : "text-ochre"}`}>{o.kind === "real" ? t.real : t.invented}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div aria-live="polite">
        <h2 className="mb-1 text-2xl">{t.how}</h2>
        <p className="mb-2">{found.o.name[lang]} · {found.p.duration.text[lang]}</p>
        <Contact key={found.p.id} lang={lang} need={need!} o={found.o} p={found.p} classInfo={classInfo} />
      </div>
    </section>
  );
}
