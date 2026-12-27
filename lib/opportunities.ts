/**
 * LocalConnect: "What can we do together?" (V3.1, SPEC 18.19). A real organisation appears only with
 * its own public contact details, the page they came from and the date they were read. It is never a
 * partner. Nothing here contacts, books or locates anyone.
 */
import { z } from "zod";
import opportunitiesJson from "../data/opportunities.json";
import type { FormValues } from "./form";
import { DOMAINS } from "./gsca";
import { format, type Lang } from "./i18n";
import { CONNECT_TEXT } from "./i18n/connect";
import { ARRANGEMENTS } from "./mobilise";

export const NEEDS = ["cooling", "energy", "water"] as const;
export type Need = (typeof NEEDS)[number];
/** The owner's ten kinds of collaboration. Only those that fit the topic and the organisation are shown. */
export const CATEGORIES = ["expert", "visit", "workshop", "mentor", "challenge", "equipment", "online", "training", "citizenScience", "livingLab"] as const;
/** published: on the organisation's own site. proposed: our idea, not yet put to them. invented: for this demonstration. */
export const PROVENANCES = ["published", "proposed", "invented"] as const;

const both = z.strictObject({ ms: z.string().min(1), en: z.string().min(1) });
const contact = z.strictObject({ label: both, phone: z.string().regex(/^0\d-\d{3,4} \d{4}$/).nullable(), email: z.email().nullable() });
const opportunity = z.strictObject({
  id: z.string(),
  category: z.enum(CATEGORIES),
  provenance: z.enum(PROVENANCES),
  mode: z.enum(ARRANGEMENTS),
  needs: z.array(z.enum(NEEDS)).min(1),
  what: both,
  purpose: both,
  outcomes: z.array(both).min(1),
  duration: z.strictObject({ text: both, basis: z.enum(["published", "estimated"]) }),
  /** The GSCA domain in which the work can give evidence. */
  evidence: z.enum(DOMAINS as [string, ...string[]]),
  /** A more exact official contact than the organisation's general one. */
  contact: contact.nullable(),
});
export const organisationSchema = z
  .strictObject({
    id: z.string(),
    kind: z.enum(["real", "invented"]),
    name: both,
    needs: z.array(z.enum(NEEDS)).min(1),
    why: both,
    contact: contact.extend({ url: z.url(), checked: z.iso.date() }).nullable(),
    note: both.nullable(),
    /** The invented profile in data/partners.synthetic.json. */
    partnerId: z.string().nullable(),
    opportunities: z.array(opportunity).min(1),
  })
  .refine((o) => (o.kind === "real" ? o.contact !== null && o.note !== null && o.partnerId === null : o.contact === null && o.partnerId !== null), "A real organisation needs a dated source; an invented one has no contact")
  .refine((o) => o.opportunities.every((p) => (o.kind === "invented" ? p.provenance === "invented" && !p.contact : p.provenance !== "invented")), "Real and invented are never mixed");
export type Organisation = z.infer<typeof organisationSchema>;
export type Opportunity = Organisation["opportunities"][number];
export const ORGANISATIONS: Organisation[] = z.array(organisationSchema).parse(opportunitiesJson);

/** The need a class's topic points to. Null means that the teacher chooses. */
export const needOf = (topicId: string | undefined): Need | null => (topicId === "f2-haba-suhu" ? "cooling" : null);

/** Organisations for a need, with only the opportunities that fit it. Real ones first, published programmes before proposals. */
export function matchOrganisations(need: Need): Organisation[] {
  const rank = (p: Opportunity) => PROVENANCES.indexOf(p.provenance);
  return ORGANISATIONS.filter((o) => o.needs.includes(need))
    .map((o) => ({ ...o, opportunities: o.opportunities.filter((p) => p.needs.includes(need)).sort((a, b) => rank(a) - rank(b)) }))
    .filter((o) => o.opportunities.length > 0)
    .sort((a, b) => Number(a.kind === "invented") - Number(b.kind === "invented"));
}

/** A message the teacher copies, completes and sends. It holds no name, school or student. */
export function enquiry(lang: Lang, need: Need, o: Opportunity, info: Pick<FormValues, "form"> | null): string {
  const t = CONNECT_TEXT[lang].enquiry;
  return [
    t.greeting,
    format(info?.form ? t.who : t.whoGeneral, { form: info?.form ?? "" }) + " " + t.work[need],
    t.ask[o.category] ?? t.askGeneral,
    t.check,
    t.end,
  ].join("\n\n");
}
