"use client";

import { useState } from "react";
import { format, type Lang } from "@/lib/i18n";
import { VALUE_TEXT } from "@/lib/i18n/value";
import { BASELINE, breakEven, capacityOf, costOf, costPerUse, FIELD_IDS, FIELDS, HORIZONS, invalidFields, MODELS, rm, validField, type Cost, type Field } from "@/lib/value";
import { signed } from "./DotRow";
import { chipClass } from "./fields";
import { useJourney } from "./JourneyState";
import KindBadge from "./KindBadge";
import NumberField from "./NumberField";
import { Card, List } from "./results/ui";

/** Three ways to give schools specialist equipment, side by side. It favours none and calls no difference a saving. */
export default function Simulator({ lang }: { lang: Lang }) {
  const t = VALUE_TEXT[lang].sim;
  const { journey, setValue } = useJourney();
  const [years, setYears] = useState<number>(5);
  const a = journey.value;
  const bad = invalidFields(a);
  const changed = FIELD_IDS.some((f) => a[f] !== BASELINE[f]);
  /** English needs "1 year". */
  const span = (s: string, n: number) => format(s, { n }).replace(/\b1 years/, "1 year");
  const field = (f: Field) => (
    <NumberField key={f} id={`value-${f}`} label={t.fields[f]} value={a[f]} min={FIELDS[f].min} max={FIELDS[f].max} step={FIELDS[f].step} hint={format(t.range, { min: FIELDS[f].min, max: FIELDS[f].max })} onChange={(n) => setValue({ value: { ...a, [f]: n } })} />
  );
  const group = (g: "main" | "more" | "builder") => FIELD_IDS.filter((f) => FIELDS[f].group === g).map(field);
  const wrong = (g: "more" | "builder") => FIELD_IDS.some((f) => FIELDS[f].group === g && !validField(f, a[f]));

  return (
    <div className="flex flex-col gap-5" data-simulator>
      <div>
        <h2 className="text-2xl font-bold">{t.title}</h2>
        <p className="mt-1">
          {t.intro} <KindBadge lang={lang} kind="assumption" />
        </p>
        <p className="mt-1 text-sm font-semibold">{t.separate}</p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
        <Card title={t.assumptions}>
          <div className="flex flex-col gap-3">
            <h3 className="font-sans text-sm font-bold">{t.groups.main}</h3>
            {group("main")}
            {(["more", "builder"] as const).map((g) => (
              <details key={g} open={wrong(g) || undefined} className="border-t border-line pt-1" data-group={g}>
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold text-leaf underline">{t.groups[g]}</summary>
                {g === "builder" && <p className="mb-3 text-xs text-muted">{t.builderNote}</p>}
                <div className="flex flex-col gap-3">{group(g)}</div>
              </details>
            ))}
            {changed && (
              <button type="button" onClick={() => setValue({ value: BASELINE })} className="min-h-11 w-fit font-semibold text-leaf underline" data-reset>
                {t.reset}
              </button>
            )}
          </div>
        </Card>

        <div role="region" aria-label={t.title} aria-live="polite" className="flex min-w-0 flex-col gap-5">
          {bad.length > 0 ? <p className="rounded-lg border border-red-300 bg-red-50 p-4 font-semibold text-red-900" data-invalid>{t.invalid}</p> : results()}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card title={t.whyTitle}>
          <List items={t.why} className="text-sm" />
          <p className="mt-3 text-sm font-semibold">{t.noRatio}</p>
        </Card>
        <Card title={t.excludedTitle}>
          <List items={t.excluded} className="text-sm" />
        </Card>
      </div>
    </div>
  );

  function results() {
    const costs = HORIZONS.map((y) => ({ y, rows: MODELS.map((m) => ({ m, total: costOf(m, a, y).total })) }));
    // One scale for all periods, so a long bar always means more money.
    const max = Math.max(...costs.flatMap((c) => c.rows.map((r) => r.total)), 1);
    const [own, pool, provider] = costs.find((c) => c.y === years)!.rows.map((r) => r.total) as [number, number, number];
    const finding = pool > own && provider > own ? t.finding.higher : pool < own && provider < own ? t.finding.lower : t.finding.mixed;
    const difference = (n: number) => (n === 0 ? t.equal : format(n > 0 ? t.more : t.less, { amount: rm(Math.abs(n)) }));
    const needed = a.schools * a.uses;
    const cap = capacityOf(a.sharedSets, needed, a);
    const use = { own: costPerUse("own", a, 5), pool: costPerUse("pool", a, 5) };
    const [bp, bv] = [breakEven("pool", a, years), breakEven("provider", a, years)];
    const parts = MODELS.map((m) => costOf(m, a, years));
    const keys = (["equipment", "basic", "maintenance", "service", "consumables", "delivery"] as const).filter((k) => parts.some((p) => p[k] > 0));
    return (
      <>
        <p className="rounded-lg border-[1.5px] border-[#8fd19b] bg-white p-4 text-lg font-bold" data-finding>
          {span(finding, years)}
        </p>
        <Card title={t.chart}>
          <div className="grid gap-6 xl:grid-cols-3">
            {costs.map(({ y, rows }) => {
              return (
                <div key={y} data-horizon={y}>
                  <h3 className="mb-2 font-sans text-base font-bold">{span(t.years, y)}</h3>
                  <ul className="flex flex-col gap-3 text-sm">
                    {rows.map((r) => (
                      <li key={r.m} data-model={r.m}>
                        <p className="flex justify-between gap-2">
                          <span>{t.models[r.m].name}</span>
                          <strong className="tabular-nums">{rm(r.total)}</strong>
                        </p>
                        <div aria-hidden="true" className="mt-1 h-3.5 border-l border-[#9ab8a0]">
                          <div className="h-full rounded-r bg-leaf" style={{ width: `${(r.total / max) * 100}%` }} />
                        </div>
                        {r.m !== "own" && (
                          <p className="text-xs text-muted">
                            {difference(r.total - rows[0]!.total)}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t.horizon}</legend>
          <div className="flex flex-wrap gap-2">
            {HORIZONS.map((y) => (
              <label key={y} className="cursor-pointer">
                <input type="radio" name="horizon" value={y} checked={years === y} onChange={() => setYears(y)} className="peer sr-only" />
                <span className={chipClass}>{span(t.years, y)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Card title={span(t.breakEven, years)}>
          <dl className="grid gap-4 text-sm sm:grid-cols-2" data-break-even>
            {(
              [
                [t.models.pool.name, bp, t.breakPool, a.poolService],
                [t.models.provider.name, bv, t.breakProvider, a.providerFee],
              ] as const
            ).map(([name, amount, text, now]) => (
              <div key={name}>
                <dt className="font-bold">{name}</dt>
                <dd>{amount === null ? t.breakNone : format(text, { amount: rm(amount) })}</dd>
                <dd className="text-muted">{format(t.now, { amount: rm(now) })}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card title={span(t.breakdown, years)} className="min-w-0">
          <Grid name={span(t.breakdown, years)} head={["", ...MODELS.map((m) => t.models[m].name)]}>
            {[...keys, "total" as const].map((k: keyof Cost) => (
              <tr key={k} className={k === "total" ? "font-bold" : ""}>
                <th scope="row" className={`border-b border-line p-2 text-left ${k === "total" ? "" : "font-normal"}`}>
                  {t.parts[k]}
                </th>
                {parts.map((p, i) => (
                  <td key={i} className="border-b border-line p-2 text-right tabular-nums">
                    {rm(p[k])}
                  </td>
                ))}
              </tr>
            ))}
          </Grid>
        </Card>
        <Card title={t.access} className="min-w-0">
          <Grid name={t.access} head={t.accessHead}>
            {(
              [
                [t.sets, String(a.schools), String(a.sharedSets), t.byContract],
                [t.slots, t.ownSet, String(cap.slots), t.byContract],
                [t.use, `${needed} / ${needed}`, `${cap.met} / ${needed}`, t.byContract],
                [t.used, "–", `${cap.utilisation.toFixed(1)}%`, t.byContract],
                [t.cost, rm(use.own!), use.pool === null ? t.notComparable : rm(use.pool), t.notComparable],
              ] as const
            ).map(([name, ...cells]) => (
              <tr key={name}>
                <th scope="row" className="border-b border-line p-2 text-left">
                  {name}
                </th>
                {cells.map((c, i) => (
                  <td key={i} className="border-b border-line p-2 text-right">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </Grid>
          <p className="mt-3 text-sm">{t.accessText}</p>
          <p className="mt-2 text-sm font-semibold">{VALUE_TEXT[lang].pilot.notTimetable}</p>
          {use.pool !== null && use.own! > 0 && (
            <p className="mt-2 rounded-lg bg-sun-soft p-3 text-sm font-semibold text-sun-ink" data-hypothesis>
              {format(t.hypothesis, { percent: signed(((use.pool - use.own!) / use.own!) * 100) })}
            </p>
          )}
        </Card>
      </>
    );
  }
}

function Grid({ name, head, children }: { name: string; head: readonly string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={name}>
      <table className="w-full min-w-[34rem] border-collapse text-sm">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className={`border-b border-line p-2 ${i ? "text-right" : "text-left"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
