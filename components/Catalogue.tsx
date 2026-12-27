import type { Lang } from "@/lib/i18n";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { SPECIALIST_TEXT } from "@/lib/i18n/specialist";
import { REFERENCES } from "@/lib/mobilise";
import { THEMES } from "@/lib/specialist";
import KitArt from "./KitArt";
import { Badge } from "./results/ui";

/** Six proposed themes, then the programmes abroad that shaped the idea. Reading matter only: nothing can be ordered. */
export default function Catalogue({ lang }: { lang: Lang }) {
  const t = SPECIALIST_TEXT[lang];
  const c = t.catalogue;
  const source = MOBILISE_TEXT[lang].connect.refSource;
  return (
    <>
      <section id="catalogue" aria-labelledby="catalogue-title" className="flex scroll-mt-4 flex-col gap-4 print:hidden" data-catalogue>
        <div>
          <h2 id="catalogue-title" className="text-2xl font-bold">
            {c.title}
          </h2>
          <p className="mt-1 max-w-3xl text-muted">{c.intro}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {THEMES.map((id, i) => {
            const w = c.themes[id];
            return (
              <li key={id} className={`flex flex-col gap-3 rounded-lg border bg-white p-5 ${i === 0 ? "border-2 border-teal" : "border-line"}`} data-theme={id}>
                <div className="flex items-center gap-3">
                  <KitArt name={id} className="h-20 w-20" />
                  <h3 className="text-lg font-bold leading-snug">
                    {i + 1}. {w.name}
                  </h3>
                </div>
                <dl className="flex flex-col gap-2 text-sm">
                  {(["instruments", "uses", "themes", "why"] as const).map((k) => (
                    <div key={k}>
                      <dt className="text-xs font-semibold text-muted">{c.labels[k]}</dt>
                      <dd>{w[k]}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-auto">
                  <Badge tone={i === 0 ? "brand" : "neutral"}>{i === 0 ? c.active : c.concept}</Badge>
                </p>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-muted">{c.drawing}</p>
      </section>

      <section aria-labelledby="influences-title" className="flex flex-col gap-4 print:hidden" data-influences>
        <div>
          <h2 id="influences-title" className="text-2xl font-bold">
            {t.influences.title}
          </h2>
          <p className="mt-1 max-w-3xl text-muted">{t.influences.intro}</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {REFERENCES.filter((r) => r.role === "benchmark").map((r) => (
            <li key={r.name} className="flex flex-col gap-2 rounded-lg border border-line bg-white p-5 text-sm">
              <h3 className="font-sans text-base font-bold">{r.name}</h3>
              <p>{r.what[lang]}</p>
              <p>
                <strong>{t.influences.lesson}:</strong> {r.lesson![lang]}
              </p>
              <p>
                <strong>{t.influences.caution}:</strong> {r.caution[lang]}
              </p>
              <p className="break-all text-muted">
                {source} {r.checked}:{" "}
                <a href={r.source} target="_blank" rel="noopener noreferrer" className="underline">
                  {r.source}
                </a>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
