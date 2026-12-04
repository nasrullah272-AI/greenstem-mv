/**
 * The lesson shape we ask the AI to fill in, as JSON Schema (SPEC 9, 9.2).
 *
 * The AI writes everything except the server-owned fields (`curriculum`,
 * `sources`). The Zod schema in lib/schema.ts stays the single source of truth:
 * this file only translates it for the provider, and every reply is still
 * checked against the full Zod schema on the server.
 */
import { z } from "zod";
import { lessonSchema } from "../schema";
import { sectionSchema, type SectionId } from "../sections";

/** What the AI writes: the lesson minus the fields the server attaches. */
export const lessonDraftSchema = lessonSchema.omit({ curriculum: true, sources: true });

// JSON Schema keywords Gemini's structured output documents as supported. Anything
// else (string lengths, regex patterns) is dropped from what we send: the full rules
// are enforced by Zod on the server, not trusted to the model.
const KEEP = new Set([
  "type",
  "title",
  "description",
  "properties",
  "required",
  "additionalProperties",
  "enum",
  "format",
  "minimum",
  "maximum",
  "items",
  "prefixItems",
  "minItems",
  "maxItems",
  "anyOf",
]);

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
  if (Array.isArray(out.prefixItems)) {
    out.minItems ??= out.prefixItems.length;
    out.maxItems ??= out.prefixItems.length;
  }
  return out;
}

let cached: unknown;

/** The schema sent with every lesson request, built once per server instance. */
export function lessonDraftJsonSchema(): unknown {
  cached ??= toGeminiSchema(z.toJSONSchema(lessonDraftSchema, { unrepresentable: "any" }));
  return cached;
}

const sectionCache = new Map<SectionId, unknown>();

/** The schema for rewriting one section (T10): only that section's fields. */
export function sectionJsonSchema(id: SectionId): unknown {
  let schema = sectionCache.get(id);
  if (!schema) {
    schema = toGeminiSchema(z.toJSONSchema(sectionSchema(id), { unrepresentable: "any" }));
    sectionCache.set(id, schema);
  }
  return schema;
}
