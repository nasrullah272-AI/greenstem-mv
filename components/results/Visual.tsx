import type { Dictionary } from "@/lib/i18n";
import { drawVisual, type Drawing, type VisualName } from "@/lib/visuals";
import type { Look } from "@/lib/visuals/draw";

/** "Original GreenSTEM drawing", or who owns it and under what licence. */
export function creditLine(d: Drawing, t: Dictionary["results"]["visuals"]): string {
  return d.source ? `${t.source}: ${d.source.title}, ${d.source.author}, ${d.source.url} · ${t.licence}: ${d.source.licence}` : t.credit;
}

/** Inside a page an SVG needs no namespace, so the page contains no web address at all. */
export const inlineSvg = (d: Drawing) => d.svg.replace(' xmlns="http://www.w3.org/2000/svg"', "");

/**
 * One teaching visual (SPEC 18.11). The SVG comes only from lib/visuals, which holds no lesson,
 * teacher or AI text, so placing it as markup is safe. On a phone a wide drawing scrolls sideways
 * inside its own box instead of shrinking until it cannot be read.
 */
export default function Visual({ name, t, look, className = "", credit = true }: { name: VisualName; t: Dictionary["results"]; look: Look; className?: string; credit?: boolean }) {
  const d = drawVisual(name, t.lang, look);
  return (
    <figure className={`print:break-inside-avoid ${className}`} data-visual={name}>
      <div className="overflow-x-auto print:overflow-visible" role="img" aria-label={d.alt} tabIndex={0}>
        <div className={`${d.width > 700 ? "min-w-[38rem]" : "min-w-[18rem]"} print:min-w-0 [&>svg]:h-auto [&>svg]:w-full`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: inlineSvg(d) }} />
      </div>
      {credit && <figcaption className="mt-1 text-xs text-muted print:text-[8pt]">{creditLine(d, t.visuals)}</figcaption>}
    </figure>
  );
}
