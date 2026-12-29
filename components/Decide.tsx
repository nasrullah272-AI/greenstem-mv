"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { SCALE_TEXT } from "@/lib/i18n/scale";
import { VIEWS, WORKSPACE_TEXT, type View } from "@/lib/i18n/workspace";
import type { PilotData } from "@/lib/performance";
import Governance from "./government/Governance";
import Overview from "./government/Overview";
import Performance from "./government/Performance";
import PilotDataForm from "./government/PilotDataForm";
import { SimulationBanner } from "./government/ui";
import WhatIf from "./government/WhatIf";

/**
 * Ruang KPM / KPM Workspace (SPEC 18.27, 18.30): four views. It opens on the real position, which is that nothing has started. The
 * invented scenario and the invented trial data are separate, never shown together, and always labelled. Memory only.
 */
export default function Decide({ lang }: { lang: Lang }) {
  const w = WORKSPACE_TEXT[lang];
  const [view, setView] = useState<View>("overview");
  const [sim, setSim] = useState(false);
  const [data, setData] = useState<PilotData | null>(null);
  const [form, setForm] = useState(false);
  const [need, setNeed] = useState(false);
  const buttons = useRef<Partial<Record<View, HTMLButtonElement | null>>>({});
  const open = (v: View) => {
    setView(v);
    setForm(false);
  };
  const go = (v: View) => {
    open(v);
    buttons.current[v]?.focus();
  };
  // The Identify link of the journey leads to the need; Improve leads to the first view. Both also work from inside this page.
  useEffect(() => {
    const show = (identify: boolean) => {
      setForm(false);
      setNeed(identify);
      setView(identify ? "governance" : "overview");
      if (identify) requestAnimationFrame(() => document.getElementById("need")?.scrollIntoView({ block: "start" }));
    };
    if (window.location.href.endsWith("#need")) requestAnimationFrame(() => show(true));
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('nav[data-journey] a[href*="/decide"]') : null;
      if (link) show(link.getAttribute("href")!.endsWith("#need"));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  const mode = SCALE_TEXT[lang].mode;
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
        <div>
          <h1 className="text-4xl">{w.title}</h1>
          <p className="text-lg font-bold" data-subtitle>{w.subtitle}</p>
          <p className="mt-1 text-lg font-semibold text-leaf">{w.motto}</p>
          <p className="text-muted">{w.promise}</p>
          <p className="text-sm font-semibold text-ochre" data-prototype>{w.prototype}</p>
        </div>
        <fieldset data-mode={sim ? "simulation" : "actual"}>
          <legend className="sr-only">{mode.label}</legend>
          <div className="flex border-2 border-brand bg-white">
            {([[false, mode.real], [true, mode.sim]] as const).map(([value, name]) => (
              <label key={name} className="flex cursor-pointer" data-mode-option={value ? "simulation" : "actual"}>
                <input type="radio" name="mode" checked={sim === value} onChange={() => {
                  setSim(value);
                  setForm(false);
                }} className="peer sr-only" />
                <span className="flex min-h-12 items-center px-4 font-bold text-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-teal">{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div role="tablist" aria-label={w.title} className="flex flex-wrap gap-x-7 border-b border-line print:hidden">
        {VIEWS.map((id, i) => (
          <button
            key={id}
            ref={(el) => {
              buttons.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={view === id}
            aria-controls="decide-panel"
            tabIndex={view === id ? 0 : -1}
            onClick={() => open(id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(VIEWS[(i + 1) % VIEWS.length]!);
              if (e.key === "ArrowLeft") go(VIEWS[(i + VIEWS.length - 1) % VIEWS.length]!);
            }}
            className={`-mb-px min-h-12 border-b-4 px-1 py-2 text-lg ${view === id ? "border-teal font-bold text-ink" : "border-transparent font-semibold text-muted hover:text-ink"}`}
          >
            {w.views[id]}
          </button>
        ))}
      </div>
      {sim && <SimulationBanner lang={lang} onClose={() => setSim(false)} />}
      <div role="tabpanel" id="decide-panel" aria-labelledby={`tab-${view}`} data-tab={view}>
        {view === "overview" && <Overview lang={lang} sim={sim} onSim={() => setSim(true)} onView={go} />}
        {view === "performance" && (form && !sim ? (
          <PilotDataForm lang={lang} data={data} onClose={() => setForm(false)} onApply={(d) => {
            setData(d);
            setForm(false);
          }} />
        ) : <Performance lang={lang} sim={sim} data={data} onData={() => setForm(true)} />)}
        {view === "whatif" && <WhatIf key={String(sim)} lang={lang} sim={sim} />}
        {view === "governance" && <Governance lang={lang} sim={sim} need={need} />}
      </div>
    </div>
  );
}
