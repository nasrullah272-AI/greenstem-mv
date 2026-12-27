import type { Instrument, Theme } from "@/lib/specialist";

/** Small original drawings for the kit and catalogue (T17r). Generic shapes: no brand, no photograph, works offline. */
const S = "#0f4a2a";
const G = "#7fb5b9";
const Y = "#f5b83d";
const B = "#9ccfe8";
const R = "#d9532c";
const W = "#ffffff";
const ART: Record<Instrument | Theme, React.ReactNode> = {
  camera: (
    <>
      <rect x="14" y="8" width="36" height="30" rx="4" fill={W} />
      <rect x="19" y="13" width="26" height="20" fill={B} />
      <path d="M19 33l9-11 7 6 5-5 5 6v4z" fill={R} />
      <path d="M22 24l6-6 7 5" stroke={Y} />
      <path d="M26 38h12l-2 18h-8z" fill={G} />
    </>
  ),
  loggers: (
    <>
      <rect x="8" y="10" width="34" height="26" rx="3" fill={W} />
      <path d="M13 31l7-6 6 2 10-11" stroke={R} />
      <path d="M13 32l9-3 14-5" stroke={S} />
      <path d="M14 36v8c0 5 8 4 8 10M25 36v8c0 5 8 4 8 10M36 36v6c0 6 8 4 8 12" />
      <circle cx="22" cy="56" r="3" fill={R} />
      <circle cx="33" cy="56" r="3" fill={Y} />
      <circle cx="44" cy="56" r="3" fill={G} />
    </>
  ),
  sensors: (
    <>
      <rect x="10" y="12" width="26" height="40" rx="4" fill={W} />
      <rect x="15" y="17" width="16" height="12" fill={G} />
      <path d="M17 37h12M17 43h8" />
      <path d="M48 20c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z" fill={B} />
    </>
  ),
  anemometer: (
    <>
      <path d="M32 26v32M22 58h20" />
      <path d="M32 26L14 16M32 26l18-10M32 26v-16" />
      <path d="M8 18a7 7 0 0 1 12-6z" fill={G} />
      <path d="M44 12a7 7 0 0 1 12 6z" fill={Y} />
      <circle cx="32" cy="26" r="4" fill={W} />
      <path d="M46 38h12M42 45h14" stroke={B} />
    </>
  ),
  lightMeter: (
    <>
      <rect x="22" y="26" width="24" height="32" rx="3" fill={W} />
      <rect x="26" y="31" width="16" height="9" fill={G} />
      <path d="M27 47h14M27 52h9" />
      <path d="M22 20a12 8 0 0 1 24 0z" fill={Y} />
      <path d="M34 20v6M10 8l6 5M8 20h8M58 8l-6 5" />
    </>
  ),
  building: (
    <>
      <path d="M8 28L32 10l24 18" fill="none" />
      <path d="M13 26v30h38V26L32 12z" fill={W} />
      <path d="M13 26L32 12l19 14z" fill={R} />
      <rect x="19" y="33" width="10" height="10" fill={B} />
      <rect x="36" y="33" width="9" height="23" fill={G} />
      <circle cx="54" cy="10" r="5" fill={Y} />
    </>
  ),
  water: (
    <>
      <path d="M24 8h16M28 8v18L14 52c-1 3 0 5 3 5h30c3 0 4-2 3-5L36 26V8" fill={W} />
      <path d="M20 42h24l5 10c1 3 0 5-2 5H17c-3 0-4-2-3-5z" fill={B} />
      <circle cx="28" cy="50" r="2" fill={W} />
      <circle cx="36" cy="47" r="2" fill={W} />
    </>
  ),
  renewable: (
    <>
      <path d="M8 56l6-20h22l-6 20z" fill={B} />
      <path d="M11 46h22M21 36l-6 20M29 36l-6 20" />
      <path d="M48 24v32" />
      <path d="M48 22L38 14M48 22l12-5M48 22l-2 13" stroke={G} strokeWidth="4" />
      <circle cx="48" cy="22" r="3" fill={Y} />
    </>
  ),
  monitoring: (
    <>
      <path d="M32 22v36M22 58h20" />
      <rect x="22" y="24" width="20" height="14" rx="2" fill={W} />
      <path d="M27 31h10" />
      <path d="M32 14h14l-4-4M46 14l-4 4" />
      <path d="M32 14H20" />
      <path d="M10 46c4-4 8 4 12 0M42 48c4-4 8 4 12 0" stroke={B} />
      <circle cx="12" cy="18" r="5" fill={Y} />
    </>
  ),
  biodiversity: (
    <>
      <path d="M16 56h32M22 56c-8-14 0-26 8-30" />
      <path d="M26 10l8-3 8 22-8 3z" fill={W} />
      <path d="M36 32l3 8" />
      <path d="M24 44h20" />
      <path d="M46 40c0-8 5-11 12-11 0 8-4 12-12 11z" fill={G} />
    </>
  ),
  agriculture: (
    <>
      <path d="M8 44h48v12H8z" fill={Y} />
      <path d="M26 44V24" />
      <path d="M26 30c-10 1-13-5-13-11 9 0 13 4 13 11zM26 26c0-8 5-12 13-12 0 8-4 12-13 12z" fill={G} />
      <path d="M46 34v18M42 52h8" />
      <rect x="41" y="24" width="11" height="10" rx="2" fill={W} />
      <path d="M42 18c3-3 7-3 10 0" />
    </>
  ),
};

/** Decorative: the name always stands beside it in text. */
export default function KitArt({ name, className = "h-16 w-16" }: { name: Instrument | Theme; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" data-art={name} className={`shrink-0 rounded-lg bg-brand-soft p-1.5 ${className}`} fill="none" stroke={S} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {ART[name]}
    </svg>
  );
}
