import type { Theme } from "@/lib/specialist";

/** Small original symbols for the catalogue themes (T17r). Instruments are photographs (T19x). Generic shapes: no brand, no photograph, works offline. */
const S = "#0f4a2a";
const G = "#7fb5b9";
const Y = "#f5b83d";
const B = "#9ccfe8";
const R = "#d9532c";
const W = "#ffffff";
const ART: Record<Theme, React.ReactNode> = {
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
export default function KitArt({ name, className = "h-16 w-16" }: { name: Theme; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" data-art={name} className={`shrink-0 rounded-lg bg-brand-soft p-1.5 ${className}`} fill="none" stroke={S} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {ART[name]}
    </svg>
  );
}
