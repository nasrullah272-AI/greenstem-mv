import type { ReactNode } from "react";

/** Small shared building blocks for the results tabs. */
export function Card({
  title,
  children,
  className = "",
  long = false,
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  /** May continue on the next printed page. Without it, a card taller than what is left of a page leaves a gap. */
  long?: boolean;
}) {
  return (
    <section className={`rounded-lg border border-line bg-white p-6 ${long ? "" : "print:break-inside-avoid"} ${className}`}>
      {title && <h2 className="mb-3 font-sans text-sm font-bold uppercase tracking-wide text-leaf">{title}</h2>}
      {children}
    </section>
  );
}

export function List({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex list-disc flex-col gap-1 pl-5 ${className}`}>
      {items.map((x, i) => (
        // Index keys: a teacher's edits can make two items read the same.
        <li key={i}><Line text={x} /></li>
      ))}
    </ul>
  );
}

const SERVICE = /^(KitDirect|KitShare|LocalConnect|Program sekolah|School programme): (.*)$/s;
/** A line that came from the teacher's equipment or expert choices is marked with its service, on screen and on paper. */
export function Line({ text }: { text: string }) {
  const m = SERVICE.exec(text);
  return m ? <span data-added={m[1]}><strong className="text-leaf">{m[1]}:</strong> {m[2]}</span> : text;
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "sample" | "brand" | "onDark";
}) {
  const styles = {
    neutral: "rounded bg-white px-2 py-0.5 text-ink ring-1 ring-line",
    sample: "rounded bg-sun-soft px-2 py-0.5 font-bold text-ochre",
    brand: "rounded bg-brand-soft px-2 py-0.5 font-semibold text-brand",
    onDark: "rounded-full bg-white/15 px-3 py-1 font-semibold text-white",
  };
  return <span className={`inline-block text-xs ${styles[tone]}`}>{children}</span>;
}
