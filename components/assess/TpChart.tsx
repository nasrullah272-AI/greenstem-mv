import type { Lang } from "@/lib/i18n";
import { ASSESS_TEXT } from "@/lib/i18n/assess";
import { summarise, type Student } from "@/lib/pbd-record";

/** Students at each TP. The number stands on each bar, so the picture also reads in black and white. */
export default function TpChart({ lang, students, tall = false }: { lang: Lang; students: readonly Student[]; tall?: boolean }) {
  const t = ASSESS_TEXT[lang];
  const { counts } = summarise(students);
  const top = Math.max(1, ...counts.map((c) => c.n));
  return (
    <figure aria-label={`${t.chart}: ${counts.map((c) => `TP${c.tp} ${c.n}`).join(", ")}`} data-tp-chart>
      <div className={`grid grid-cols-6 items-end gap-2 border-b-2 border-ink ${tall ? "h-52" : "h-32"}`} aria-hidden="true">
        {counts.map((c) => (
          <div key={c.tp} className="flex h-full flex-col items-center justify-end">
            <span className="text-lg font-bold" data-count={c.tp}>{c.n}</span>
            <span className="w-full bg-teal transition-[height] motion-reduce:transition-none" style={{ height: `${(c.n / top) * 78}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-6 gap-2 text-center font-bold" aria-hidden="true">{counts.map((c) => <span key={c.tp}>TP{c.tp}</span>)}</div>
    </figure>
  );
}
