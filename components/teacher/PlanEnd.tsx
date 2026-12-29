import Link from "next/link";
import type { ReactNode } from "react";

/** The next step stays in sight at the foot of a long plan. */
export default function PlanEnd({ href, label, children }: { href: string; label: string; children?: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t-2 border-ink bg-white px-6 py-3 print:hidden" data-next-bar>
      <Link href={href} className="inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-next>{label}</Link>
      {children}
    </div>
  );
}
