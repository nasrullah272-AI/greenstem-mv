import type { Lang } from "@/lib/i18n";
import { GSCA_TEXT } from "@/lib/i18n/gsca";

/** One decimal, with a sign for changes. A true zero has no sign. */
export const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1).replace(/\.0$/, "")}`;

export function Legend({ lang }: { lang: Lang }) {
  const o = GSCA_TEXT[lang].occasions;
  return (
    <p className="mb-3 flex gap-5 text-sm" aria-hidden="true">
      <span className="flex items-center gap-2">
        <span className="h-3.5 w-3.5 rounded-full border-[2.5px] border-leaf bg-white" /> {o.pre}
      </span>
      <span className="flex items-center gap-2">
        <span className="h-3.5 w-3.5 rounded-full bg-leaf" /> {o.post}
      </span>
    </p>
  );
}

type Props = { name: string; pre: number | null; post: number | null; text: { pre: string; post: string }; missing: string };
const show = (n: number) => n.toFixed(1).replace(/\.0$/, "");

/** One domain on a 0 to 4 line: a ring before, a solid dot after. The numbers are always written too. */
export default function DotRow({ name, pre, post, text, missing }: Props) {
  const at = (n: number) => `${(n / 4) * 100}%`;
  const say = (n: number | null) => (n === null ? missing : show(n));
  return (
    <div className="grid items-center gap-x-5 gap-y-1 text-sm md:grid-cols-[15rem_1fr_13rem]" data-dots>
      <p className="font-semibold">{name}</p>
      <div aria-hidden="true" className="flex items-center gap-2 text-xs text-muted">
        0
      <div className="relative mx-2 h-6 flex-1">
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#9ab8a0]" />
        {[0, 1, 2, 3, 4].map((n) => (
          <span key={n} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-[#9ab8a0]" style={{ left: at(n) }} />
        ))}
        {pre !== null && post !== null && pre !== post && <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-leaf" style={{ left: at(Math.min(pre, post)), width: at(Math.abs(post - pre)) }} />}
        {post !== null && <span className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-leaf ring-2 ring-white" style={{ left: at(post) }} />}
        {pre !== null && <span className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-leaf ${pre === post ? "h-6 w-6" : "h-3.5 w-3.5 bg-white"}`} style={{ left: at(pre) }} />}
      </div>
        4
      </div>
      <p className="text-muted">
        {text.pre} <strong className="text-ink">{say(pre)}</strong> · {text.post} <strong className="text-ink">{say(post)}</strong>
      </p>
    </div>
  );
}
