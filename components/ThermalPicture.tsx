import type { DETECTIVES } from "@/lib/i18n/detectives";

/** One original drawing that teaches how to read a thermal image. No numbers, and stamped as an illustration. */
const SCALE = ["#1d1147", "#51127c", "#b63679", "#fb8861", "#fcfdbf"];

export default function ThermalPicture({ p }: { p: (typeof DETECTIVES)["ms"]["picture"] }) {
  const spot = (x: number, y: number, n: string) => (
    <g>
      <circle cx={x} cy={y} r="13" fill="#fff" stroke="#172b36" strokeWidth="2" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#172b36">
        {n}
      </text>
    </g>
  );
  return (
    <figure className="grid items-start gap-4 md:grid-cols-2 print:break-inside-avoid print:grid-cols-2" data-thermal>
      <div>
        <svg role="img" aria-label={p.alt} viewBox="0 0 440 290" className="w-full rounded-lg border border-line" fontFamily="Arial, Helvetica, sans-serif">
          <defs>
            <linearGradient id="thermal-roof" x1="0" x2="1">
              <stop offset="0" stopColor={SCALE[4]} />
              <stop offset="0.7" stopColor={SCALE[3]} />
            </linearGradient>
            <linearGradient id="thermal-wall" x1="0" x2="1">
              <stop offset="0" stopColor={SCALE[2]} />
              <stop offset="1" stopColor={SCALE[1]} />
            </linearGradient>
            <linearGradient id="thermal-scale" x1="0" x2="1">
              {SCALE.map((c, i) => (
                <stop key={c} offset={i / 4} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
          <rect width="440" height="232" fill={SCALE[0]} />
          <rect y="196" width="440" height="36" fill={SCALE[2]} />
          <path d="M50 96L112 40H330L392 96z" fill="url(#thermal-roof)" />
          <path d="M240 56h60l18 26h-66z" fill={SCALE[1]} />
          <rect x="70" y="96" width="302" height="104" fill="url(#thermal-wall)" />
          <path d="M218 96h176v16H218z" fill={SCALE[3]} />
          <path d="M230 112h142v88H230z" fill={SCALE[0]} opacity="0.75" />
          <rect x="96" y="122" width="54" height="42" fill={SCALE[3]} />
          <rect x="262" y="128" width="54" height="42" fill={SCALE[1]} />
          {spot(150, 68, p.roof)}
          {spot(284, 69, p.foil)}
          {spot(345, 150, p.shade)}
          <rect y="232" width="440" height="58" fill="#fff" />
          <rect x="120" y="242" width="200" height="12" fill="url(#thermal-scale)" />
          <text x="112" y="253" textAnchor="end" fontSize="14" fill="#172b36">{p.cool}</text>
          <text x="328" y="253" fontSize="14" fill="#172b36">{p.hot}</text>
          <text x="220" y="278" textAnchor="middle" fontSize="14" fontWeight="700" fill="#172b36">{p.stamp}</text>
        </svg>
      </div>
      <figcaption>
        <h3 className="mb-1 font-sans text-sm font-bold text-leaf">{p.title}</h3>
        <ol className="flex list-decimal flex-col gap-1 pl-5">
          {p.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}
