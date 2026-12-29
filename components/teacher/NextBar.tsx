import Link from "next/link";

/** The end of every step: one next action, and at most one way to skip. */
export default function NextBar({ href, label, onNext, skip }: { href: string; label: string; onNext?: () => void; skip?: { href: string; label: string; onClick?: () => void } }) {
  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-2 border-t-2 border-ink pt-5 print:hidden" data-next-bar>
      <Link href={href} onClick={onNext} className="inline-flex min-h-14 w-full items-center justify-center bg-teal px-8 text-lg font-bold text-white no-underline hover:bg-teal-deep sm:w-auto" data-primary data-next>{label}</Link>
      {skip && <Link href={skip.href} onClick={skip.onClick} className="inline-flex min-h-12 items-center text-lg font-semibold text-leaf underline" data-skip>{skip.label}</Link>}
    </div>
  );
}
