/**
 * The lesson shape we ask the AI to fill in, as JSON Schema (SPEC 9, 9.2).
 *
 * The AI writes everything except the server-owned fields (`curriculum`,
 * `sources`). The Zod schema in lib/schema.ts stays the single source of truth:
 * this file only translates it for the provider, and every reply is still
 * checked against the full Zod schema on the server.
 */
import { z } from "zod";
import { challengeSchema, lessonSchema } from "../schema";
import { sectionSchema, type SectionId } from "../sections";

/** What the AI writes: the lesson minus the fields the server attaches. */
export const lessonDraftSchema = lessonSchema.omit({ curriculum: true, sources: true, visuals: true, programme: true });

// The shape sent to Gemini is deliberately simpler than the Zod schema: fields,
// types, required fields, enums and the five fixed 5E stages. Length, pattern,
// range and item-count rules are left out, because each one multiplies the
// combinations Gemini must support and a full lesson exceeded its limit (HTTP 400,
// first real call, 4 Dec 2026). Every rule is still enforced by Zod and
// lib/checks.ts on the server; nothing is trusted to the model.
const KEEP = new Set(["type", "properties", "required", "enum", "items", "prefixItems", "anyOf"]);

/** Reduces a JSON Schema to the keywords Gemini supports. Pure, so it is easy to test. */
export function toGeminiSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(toGeminiSchema);
  if (!node || typeof node !== "object") return node;

  const src = node as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(src)) {
    if (key === "const") {
      out.enum = [value];
    } else if (key === "properties" && value && typeof value === "object") {
      out.properties = Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, toGeminiSchema(v)]),
      );
    } else if (key === "items" && value === false) {
      // A closed tuple: expressed below through minItems/maxItems instead.
    } else if (KEEP.has(key)) {
      out[key] = typeof value === "object" ? toGeminiSchema(value) : value;
    }
  }
  // A fixed tuple (the five 5E stages) keeps its exact length.
  if (Array.isArray(out.prefixItems)) {
    out.minItems = out.prefixItems.length;
    out.maxItems = out.prefixItems.length;
  }
  return out;
}

/** The AI never chooses or draws a visual (SPEC 18.11), so it is never asked for one. */
const APP_ONLY = ["picture", "space", "records"];
/** The test mark is left out of an ordinary request, so that request stays exactly as it was before T15a. */
const ORDINARY = [...APP_ONLY, "testStatus"];
function without(names: string[], node: unknown): unknown {
  if (Array.isArray(node)) return node.map((n) => without(names, n));
  if (!node || typeof node !== "object") return node;
  return Object.fromEntries(Object.entries(node).filter(([k]) => !names.includes(k)).map(([k, v]) => [k, without(names, v)]));
}

let cached: unknown;
let cachedWithChallenge: unknown;

/** The schema sent with every lesson request, built once per server instance. The challenge is asked for only with a pathway. */
export function lessonDraftJsonSchema(withChallenge = false): unknown {
  const make = (schema: z.ZodType) => toGeminiSchema(z.toJSONSchema(schema, { unrepresentable: "any" }));
  if (withChallenge) return (cachedWithChallenge ??= without(APP_ONLY, make(lessonDraftSchema.extend({ challenge: challengeSchema }))));
  return (cached ??= without(ORDINARY, make(lessonDraftSchema.omit({ challenge: true }))));
}

const sectionCache = new Map<string, unknown>();

/** The schema for rewriting one section (T10): only that section's fields. */
export function sectionJsonSchema(id: SectionId, withChallenge = false): unknown {
  const key = `${id}:${withChallenge}`;
  let schema = sectionCache.get(key);
  if (!schema) {
    schema = toGeminiSchema(z.toJSONSchema(sectionSchema(id), { unrepresentable: "any" }));
    schema = without(withChallenge ? APP_ONLY : ORDINARY, schema);
    sectionCache.set(key, schema);
  }
  return schema;
}
