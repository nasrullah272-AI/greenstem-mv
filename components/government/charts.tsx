import type { ReactNode } from "react";

/** Plain SVG charts for the dashboard. Each one is named, and every value is also written as text. */
export const PALETTE = ["#00909a", "#c77f00", "#3f5fc4", "#b8446f", "#6a9a1f"] as const;
const TRACK = "#e3e9ec", INK = "#172b36", MUTED = "#465a66", TEAL = "#087f8c", GOLD = "#7f5a16";

export function Panel({ title, note, children, className = "", name }: { title: string; note?: ReactNode; children: ReactNode; className?: string; name: string }) {
  return (
    <section className={`flex min-w-0 flex-col border border-line bg-white p-5 ${className}`} aria-label={title} data-panel={name}>
      <h3 className="font-sans text-base font-bold">{title}</h3>
      <div className="mt-3 flex flex-1 flex-col justify-center">{children}</div>
      {note && <p className="mt-3 text-sm text-muted">{note}</p>}
    </section>
  );
}

/** Teal at the proposed target, orange below it. "plain" is for planned figures, which are not results.
 * A ring from 0 to 100 with a mark at the target. An empty ring means that nothing has been measured. */
export function Gauge({ value, target, text, label, plain }: { value: number | null; target: number | null; text: string; label: string; plain?: boolean }) {
  const R = 50, C = 2 * Math.PI * R;
  const angle = ((target ?? 0) / 100) * 2 * Math.PI - Math.PI / 2;
  const p = (r: number) => `${70 + r * Math.cos(angle)},${70 + r * Math.sin(angle)}`;
  const [x1, y1] = p(40).split(","), [x2, y2] = p(63).split(",");
  return (
    <svg viewBox="0 0 140 140" role="img" aria-label={label} className="mx-auto block w-full max-w-36">
      <circle cx="70" cy="70" r={R} fill="none" stroke={TRACK} strokeWidth="14" strokeDasharray={value === null ? "3 5" : undefined} />
      {value !== null && <circle cx="70" cy="70" r={R} fill="none" stroke={plain || target === null || value >= target ? TEAL : "#c77f00"} strokeWidth="14" strokeDasharray={`${(Math.min(value, 100) / 100) * C} ${C}`} transform="rotate(-90 70 70)" data-arc />}
      {target !== null && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="3" />}
      <text x="70" y={text.length > 4 ? 77 : 78} textAnchor="middle" fontSize={text.length > 4 ? 21 : 25} fontWeight="700" fill={value === null ? MUTED : INK}>{text}</text>
    </svg>
  );
}

export type Slice = { name: string; value: number; text: string };
/** Parts of one whole, largest first. Colours keep a fixed order, and the list beside it names each part and its share. */
export function Pie({ slices, centre, caption, label }: { slices: Slice[]; centre: string; caption: string; label: string }) {
  const total = slices.reduce((n, s) => n + s.value, 0);
  const point = (share: number, r: number) => `${100 + r * Math.sin(share * 2 * Math.PI)},${100 - r * Math.cos(share * 2 * Math.PI)}`;
  const shares = slices.map((s) => s.value / total);
  return (
    <div className="grid items-center gap-x-6 gap-y-4 sm:grid-cols-[11rem_1fr]" data-pie>
      <svg viewBox="0 0 200 200" role="img" aria-label={`${label}. ${slices.map((s, i) => `${s.name}: ${s.text}, ${(shares[i]! * 100).toFixed(0)}%`).join("; ")}`} className="mx-auto w-full max-w-44">
        {shares.map((share, i) => {
          const from = shares.slice(0, i).reduce((a, b) => a + b, 0);
          const to = from + share;
          const big = share > 0.5 ? 1 : 0;
          return <path key={i} d={`M${point(from, 95)} A95,95 0 ${big} 1 ${point(to, 95)} L${point(to, 56)} A56,56 0 ${big} 0 ${point(from, 56)} Z`} fill={PALETTE[i]} stroke="#ffffff" strokeWidth="2.5"><title>{`${slices[i]!.name}: ${slices[i]!.text}`}</title></path>;
        })}
        <text x="100" y="98" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{centre}</text>
        <text x="100" y="118" textAnchor="middle" fontSize="14" fill={MUTED}>{caption}</text>
      </svg>
      <ul className="text-sm">
        {slices.map((s, i) => (
          <li key={s.name} className="grid grid-cols-[0.9rem_1fr_auto] items-center gap-x-2.5 border-b border-line py-1.5 last:border-0">
            <span aria-hidden="true" className="h-3.5 w-3.5" style={{ background: PALETTE[i] }} />
            <span>{s.name}<span className="block text-xs text-muted">{s.text}</span></span>
            <strong className="text-base tabular-nums">{(shares[i]! * 100).toFixed(0)}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Before and after for the same students: two bars for each competency, one percentage scale. */
export function Pairs({ rows, names }: { rows: { name: string; before: number | null; after: number | null; change: string; id: string }[]; names: { before: string; after: string } }) {
  const bar = (v: number | null, colour: string) => (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="h-4 flex-1 bg-[#e3e9ec]">{v !== null && <span className="block h-full" style={{ width: `${v}%`, background: colour }} />}</span>
      <span className="w-12 text-right text-sm font-bold tabular-nums">{v === null ? "–" : `${v.toFixed(0)}%`}</span>
    </span>
  );
  return (
    <div data-pairs>
      <p className="mb-3 flex gap-5 text-sm"><Key colour="#8fb9bd" name={names.before} /><Key colour={TEAL} name={names.after} /></p>
      <ul className="flex flex-col gap-4">
        {rows.map((r) => (
          <li key={r.id} data-competency={r.id}>
            <p className="mb-1 flex justify-between gap-3"><span className="font-semibold">{r.name}</span><strong className="tabular-nums text-leaf">{r.change}</strong></p>
            <span className="sr-only">{names.before}: </span>{bar(r.before, "#8fb9bd")}
            <span className="sr-only">{names.after}: </span><span className="mt-0.5 block">{bar(r.after, TEAL)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
const Key = ({ colour, name }: { colour: string; name: string }) => <span className="flex items-center gap-2"><span aria-hidden="true" className="h-3.5 w-3.5" style={{ background: colour }} />{name}</span>;

/** One bar for each row on a shared scale, with one mark for the target. */
export function Bars({ rows, max, target, targetName }: { rows: { name: string; value: number | null; text: string; pale?: boolean }[]; max: number; target: number | null; targetName: string }) {
  return (
    <div data-bars>
      <ul className="flex flex-col gap-3.5">
        {rows.map((r) => (
          <li key={r.name}>
            <p className="mb-1 flex justify-between gap-3"><span className="font-semibold">{r.name}</span><strong className="tabular-nums">{r.text}</strong></p>
            <span aria-hidden="true" className="relative block h-5 bg-[#e3e9ec]">
              {r.value !== null && <span className="block h-full" style={{ width: `${(r.value / max) * 100}%`, background: r.pale ? "#8fb9bd" : target !== null && max === 100 && r.value < target ? "#c77f00" : TEAL }} />}
              {target !== null && <span className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${(target / max) * 100}%` }} />}
            </span>
          </li>
        ))}
      </ul>
      {target !== null && <p className="mt-2.5 flex items-center gap-2 text-sm"><span aria-hidden="true" className="h-4 w-0.5 bg-ink" />{targetName}</p>}
    </div>
  );
}

/** One line over four quarters, with the target as a dashed line. */
export function TrendLine({ values, target, targetName, quarters, label }: { values: readonly number[]; target: number | null; targetName: string; quarters: string[]; label: string }) {
  const W = 640, H = 250, L = 44, R = 20, T = 26, B = 34;
  const low = Math.max(0, Math.floor((Math.min(...values, target ?? 100) - 6) / 10) * 10), high = 100;
  const x = (i: number) => L + 36 + (i * (W - L - R - 72)) / 3;
  const y = (v: number) => T + ((high - v) / (high - low)) * (H - T - B);
  const line = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full">
      {[low, (low + high) / 2, high].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#d5dde2" /><text x={L - 8} y={y(v) + 5} textAnchor="end" fontSize="15" fill={MUTED}>{v}</text></g>)}
      <polygon points={`${x(0)},${y(low)} ${line} ${x(3)},${y(low)}`} fill={TEAL} opacity="0.1" />
      {target !== null && <line x1={L} x2={W - R} y1={y(target)} y2={y(target)} stroke={GOLD} strokeWidth="2" strokeDasharray="7 5" />}
      <polyline points={line} fill="none" stroke={TEAL} strokeWidth="4" />
      {values.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="6.5" fill={TEAL} stroke="#ffffff" strokeWidth="2.5" />
          <text x={x(i)} y={y(v) + 28} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} stroke="#ffffff" strokeWidth="5" paintOrder="stroke">{v.toFixed(0)}</text>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="15" fill={MUTED}>{quarters[i]}</text>
        </g>
      ))}
      {target !== null && <text x={L + 4} y={y(target) - 8} fontSize="15" fontWeight="700" fill={GOLD} stroke="#ffffff" strokeWidth="5" paintOrder="stroke">{targetName}</text>}
    </svg>
  );
}
