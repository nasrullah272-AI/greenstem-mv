"use client";

import { useState } from "react";
import { expansion, KITS_PER_HUB, SCHOOLS_PER_HUB } from "@/lib/growth";
import { format, type Lang } from "@/lib/i18n";
import { STRATEGY_TEXT } from "@/lib/i18n/strategy";
import { WORKSPACE_TEXT } from "@/lib/i18n/workspace";
import { rm } from "@/lib/value";
import Play from "./Play";
import { Assumptions, quiet, Reading, Slider } from "./ui";

const n = (x: number) => x.toLocaleString("en-US");
const START = { schools: 155, perHub: SCHOOLS_PER_HUB, kits: KITS_PER_HUB };

/** How many operating clusters and kits a larger service would need. Part of the cost only. */
export default function Capacity({ lang }: { lang: Lang }) {
  const t = STRATEGY_TEXT[lang].capacity;
  const w = WORKSPACE_TEXT[lang].whatif;
  const [v, setV] = useState(START);
  const c = expansion(v.schools, v.perHub, v.kits);
  const side = c.slots < c.planned ? "short" : c.slots === c.planned ? "exact" : "enough";
  const most = Math.max(c.slots, c.planned);
  const facts: [string, string, string][] = [
    ["hubs", n(c.hubs), t.hubs], ["kits", n(c.kits), t.kitsOut], ["slots", n(c.slots), t.slots],
    ["use", `${c.use.toFixed(1)}%`, t.use], ["buy", rm(c.kitCost), t.buy], ["run", rm(c.serviceCost), t.run],
  ];
  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr] [&>*]:min-w-0" data-capacity-model={side}>
      <div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3" aria-live="polite">
          {facts.map(([id, x, k]) => <div key={id} className="flex flex-col-reverse justify-end" data-need={id}><dt className="text-muted">{k}</dt><dd className="text-2xl font-bold tabular-nums sm:text-3xl">{x}</dd></div>)}
        </dl>
        <figure className="m-0 mt-5">
          <figcaption className="font-bold">{t.y}</figcaption>
          <div role="img" aria-label={`${t.needed}: ${n(c.planned)}. ${t.possible}: ${n(c.slots)}`} className="mt-2 flex flex-col gap-2">
            {([[t.needed, c.planned, "bg-ink"], [t.possible, c.slots, side === "short" ? "bg-[#c77f00]" : "bg-teal"]] as const).map(([k, x, tone]) => (
              <div key={k} className="grid grid-cols-[5.5rem_1fr_4rem] items-center gap-3"><span className="font-semibold">{k}</span><span className="h-8 bg-[#e3e9ec]"><span className={`block h-full ${tone}`} style={{ width: `${(x / most) * 100}%` }} /></span><strong className="text-right tabular-nums">{n(x)}</strong></div>
            ))}
          </div>
        </figure>
        <div className="mt-4 grid gap-x-8 sm:grid-cols-3">
          <Slider id="cap-schools" label={t.schools} value={v.schools} min={20} max={1500} step={5} text={n(v.schools)} onChange={(schools) => setV({ ...v, schools })} />
          <Slider id="cap-hub" label={t.perHub} value={v.perHub} min={5} max={40} step={1} text={String(v.perHub)} onChange={(perHub) => setV({ ...v, perHub })} />
          <Slider id="cap-kits" label={t.kits} value={v.kits} min={1} max={6} step={1} text={String(v.kits)} onChange={(kits) => setV({ ...v, kits })} />
        </div>
        <Play lang={lang} from={20} to={1500} step={5} onChange={(schools) => setV((now) => ({ ...now, schools }))} />
        {(v.schools !== START.schools || v.perHub !== START.perHub || v.kits !== START.kits) && <button type="button" onClick={() => setV(START)} className={quiet}>{w.reset}</button>}
        <Assumptions lang={lang} items={t.assume} />
      </div>
      <Reading rows={[
        [w.heads.changed, format(t.changed, { n: n(v.schools), p: v.perHub, k: v.kits })],
        [w.heads.result, format(t.result[side], { s: n(Math.abs(c.slots - c.planned)) })],
        [w.heads.threshold, t.threshold],
        [w.heads.action, t.action[side]],
      ]} />
    </div>
  );
}
