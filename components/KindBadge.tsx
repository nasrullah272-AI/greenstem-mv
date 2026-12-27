import type { Lang } from "@/lib/i18n";
import { VALUE_TEXT } from "@/lib/i18n/value";
import type { Kind } from "@/lib/value";

/** A label in words with its own shape, so it never depends on colour. */
const LOOK: Record<Kind, string> = {
  actual: "bg-teal text-white",
  synthetic: "bg-sun-soft text-ochre",
  target: "border-2 border-teal bg-white text-leaf",
  assumption: "border-2 border-dashed border-ochre bg-white text-ochre",
  notMeasured: "bg-paper text-muted ring-1 ring-line",
};
export default function KindBadge({ lang, kind }: { lang: Lang; kind: Kind }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${LOOK[kind]}`} data-kind={kind}>
      {VALUE_TEXT[lang].kinds[kind].name}
    </span>
  );
}
