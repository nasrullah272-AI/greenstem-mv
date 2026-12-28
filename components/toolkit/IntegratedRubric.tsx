import type { Lang } from "@/lib/i18n";
import { PBD_TEXT } from "@/lib/i18n/pbd";
import { TPS } from "@/lib/pbd";

/** Science mastery and sustainability evidence side by side, for one reading of one piece of work. The page and the PDF draw the same table. */
export default function IntegratedRubric({ lang, only }: { lang: Lang; only?: readonly (typeof TPS)[number][] }) {
  const t = PBD_TEXT[lang].rubric;
  const cell = "border border-[#c3ced4] px-2 py-2 text-left align-top sm:px-3";
  return (
    <table className="w-[99.7%] border-collapse bg-white text-[0.95rem] leading-snug" data-rubric>
      <thead>
        <tr>
          <th scope="col" className={`${cell} w-10 bg-brand sm:w-14 text-white`}>{t.tp}</th>
          <th scope="col" className={`${cell} w-[43%] bg-brand text-white`}>
            {t.science}
            <span className="block text-sm font-normal">{t.scienceNote}</span>
          </th>
          <th scope="col" className={`${cell} bg-teal text-white`}>
            {t.esd}
            <span className="block text-sm font-normal">{t.esdNote}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {(only ?? TPS).map((n) => (
          <tr key={n} data-tp={n}>
            <th scope="row" className={`${cell} whitespace-nowrap`}>TP{n}</th>
            <td className={cell}>{t.rows[n][0]}</td>
            <td className={`${cell} bg-brand-soft`}>{t.rows[n][1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
