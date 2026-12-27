"use client";

import { useEffect, useState } from "react";
import { dictionary, type Lang } from "@/lib/i18n";
import { MOBILISE_TEXT } from "@/lib/i18n/mobilise";
import { GUIDES } from "@/lib/mobilise";
import { qr, qrPath, QR_SIDE } from "@/lib/qr";
import { Badge, List } from "./results/ui";
import Visual from "./results/Visual";

const PARTS = ["setup", "safety", "condition", "trouble", "care"] as const;

/** Short guides for the prepared set. Always on the page, so a scanned label works without any other step. */
export default function EquipmentGuide({ lang }: { lang: Lang }) {
  const t = MOBILISE_TEXT[lang].guide;
  const results = dictionary(lang).results;
  const [labels, setLabels] = useState<Record<string, string | null>>({});

  // A QR label opens this page at one guide: unfold it.
  useEffect(() => {
    const open = () => {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView();
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const showLabel = (id: string) => {
    // A file on a laptop has no address that a phone could open, so there the written code is used.
    const code = window.location.protocol === "file:" ? null : qr(`${window.location.origin}/kit${lang === "en" ? "?lang=en" : ""}#guide-${id}`);
    setLabels((l) => ({ ...l, [id]: code && qrPath(code) }));
  };

  return (
    <section id="guide" aria-labelledby="guide-title" className="flex scroll-mt-4 flex-col gap-3 print:hidden print:has-[details[open]]:flex" data-guide>
      <div>
        <h2 id="guide-title" className="text-2xl font-bold">
          {t.title}
        </h2>
        <p className="mt-1 text-muted">{t.intro}</p>
      </div>
      <p role="note" className="rounded-lg bg-sun-soft p-3 text-sm text-sun-ink">
        {t.unverified}
      </p>
      {GUIDES.map((g) => {
        const w = t.items[g.key];
        const label = labels[g.id];
        return (
          <details key={g.id} id={`guide-${g.id}`} className="scroll-mt-4 rounded-lg border border-line bg-white" data-guide-item={g.id}>
            <summary className="flex min-h-12 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-5 py-3 font-bold">
              <Badge tone="brand">{g.id}</Badge> {w.name}
            </summary>
            <div className="grid gap-5 border-t border-line p-5 lg:grid-cols-[1fr_18rem]">
              <div className="min-w-0">
                <p className="mb-3">{w.what}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {PARTS.map((p) => (
                    <div key={p}>
                      <h3 className="mb-1 font-sans text-sm font-bold text-leaf">{t.parts[p]}</h3>
                      <List items={w[p]} className="text-sm" />
                    </div>
                  ))}
                </div>
                {g.visual && <Visual name={g.visual} t={results} look="print" className="mt-5 max-w-2xl" />}
              </div>
              <div className="flex min-w-0 flex-col gap-4">
                {label === undefined ? (
                  <button type="button" onClick={() => showLabel(g.id)} className="min-h-11 w-fit rounded-lg border-[1.5px] border-brand px-4 py-2 font-semibold text-brand hover:bg-brand-soft print:hidden">
                    {t.qrButton}
                  </button>
                ) : (
                  <div className="rounded-lg border border-line p-3" data-qr={label ? "ok" : "long"}>
                    {label && (
                      <svg role="img" aria-label={t.qrAlt} viewBox={`0 0 ${QR_SIDE} ${QR_SIDE}`} shapeRendering="crispEdges" className="w-40 bg-white">
                        <path d={label} fill="#000" />
                      </svg>
                    )}
                    <p className="mt-1 font-bold">
                      {t.code}: {g.id} · {w.name}
                    </p>
                    <p className="mt-1 text-sm text-muted print:hidden">
                      {label ? `${t.qrNote} ${t.print}` : window.location.protocol === "file:" ? t.qrFile : t.qrLong}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </details>
        );
      })}
    </section>
  );
}
