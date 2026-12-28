import type { Dictionary } from "@/lib/i18n";
import type { AnswerSpace as Space } from "@/lib/schema";
import Visual from "./Visual";

/** Where students write, plot or sketch. Everything here is printed empty. */
export default function AnswerSpace({ space, t }: { space: Space; t: Dictionary["results"] }) {
  if (space.kind === "graph") return <Visual name="graph-blank" t={t} look="print" className="mt-2" />;
  if (space.kind === "sketch") {
    return (
      <div className="mt-2 flex h-64 flex-col justify-between rounded border border-muted p-3 text-sm print:break-inside-avoid" data-space="sketch">
        <span className="text-muted">{t.visuals.sketch}</span>
        <span className="grid gap-3 sm:grid-cols-2 print:grid-cols-2">
          {space.labels.map((l) => (
            <span key={l} className="flex items-end gap-2">
              {l}: <span className="h-6 flex-1 border-b border-ink" />
            </span>
          ))}
        </span>
      </div>
    );
  }
  return (
    <div className="mt-2 overflow-x-auto print:break-inside-avoid print:overflow-visible" data-space="table">
      <table className="w-full min-w-[30rem] border-collapse text-sm print:min-w-0">
        <thead>
          <tr>
            {space.columns.map((c, i) => (
              // Two columns are a question and its answer: the answer needs the room.
              <th key={c} scope="col" className={`border border-muted p-1.5 text-left font-semibold ${i === 0 && space.columns.length === 2 ? "w-2/5" : ""}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {space.rows.map((r) => (
            <tr key={r} className={space.tall ? "h-14" : "h-8"}>
              <th scope="row" className="border border-muted p-1.5 text-left font-normal">
                {r}
              </th>
              {space.columns.slice(1).map((c) => (
                <td key={c} className="border border-muted" />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
