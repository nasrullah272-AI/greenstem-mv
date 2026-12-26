import type { Lang } from "@/lib/i18n";

/**
 * Secretariat equipment kits, by DSKP topic (T12 DEMO, owner decision 10 Dec 2026).
 *
 * SAMPLE data for the capstone demonstration: the kit list, contents and stock
 * are not confirmed by the secretariat yet (SPEC 16, item 15). The demo never
 * sends or stores a request; the real loan flow waits for PDPA sign-off.
 */
export type Kit = {
  id: string;
  name: Record<Lang, string>;
  contents: Record<Lang, string[]>;
  image: string;
  isSample: true;
};

const KITS: Record<string, Kit> = {
  "f2-haba-suhu": {
    id: "kit-haba-suhu",
    name: { ms: "Kit Haba & Suhu", en: "Heat & Temperature Kit" },
    contents: {
      ms: ["12 termometer (2 bagi setiap kumpulan)", "6 jam randik", "Kertas graf dan lembaran rekod", "Kad panduan keselamatan"],
      en: ["12 thermometers (2 per group)", "6 stopwatches", "Graph paper and record sheets", "Safety guide card"],
    },
    image: "/images/kit-urusetia.jpg",
    isSample: true,
  },
};

/** The secretariat kit for a topic, or null if there is none. */
export function kitForTopic(topicId: string): Kit | null {
  return Object.prototype.hasOwnProperty.call(KITS, topicId) ? (KITS[topicId] ?? null) : null;
}
