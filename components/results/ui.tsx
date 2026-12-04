import type { ReactNode } from "react";

/** Small shared building blocks for the results tabs. */
export function Card({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line p-5 ${className}`}>
      {title && <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand">{title}</h2>}
      {children}
    </section>
  );
}

export function List({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`flex list-disc flex-col gap-1 pl-5 ${className}`}>
      {items.map((x, i) => (
        // Index keys: a teacher's edits can make two items read the same.
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "sample" | "brand" }) {
  const styles = {
    neutral: "bg-white text-ink ring-1 ring-line",
    sample: "bg-amber-100 font-semibold text-amber-900",
    brand: "bg-brand-soft font-semibold text-brand",
  };
  return <span className={`inline-block rounded px-2 py-0.5 text-xs ${styles[tone]}`}>{children}</span>;
}
