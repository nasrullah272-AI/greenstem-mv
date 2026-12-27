import { format, type Lang } from "@/lib/i18n";
import { JOURNEY_TEXT } from "@/lib/i18n/journey";
import type { ItemGap } from "@/lib/readiness";
import { Badge } from "./results/ui";

/** Every open gap on its own line, essential ones first. */
export default function GapList({ lang, gaps }: { lang: Lang; gaps: ItemGap[] }) {
  const t = JOURNEY_TEXT[lang].gaps;
  if (gaps.length === 0) return <p className="text-sm">{t.none}</p>;
  return (
    <ul className="flex flex-col gap-2 text-sm" data-gaps>
      {gaps.map((g) => (
        <li key={g.item} className="flex flex-wrap items-center gap-2" data-gap={g.item} data-tier={g.tier}>
          <Badge tone={g.tier === "essential" ? "sample" : "neutral"}>{t[g.tier]}</Badge>
          {format(t.items[g.item], { short: g.short ?? 0 })}
        </li>
      ))}
    </ul>
  );
}
