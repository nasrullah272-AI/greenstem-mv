/**
 * Editing one section in the browser (TICKETS T10, F06).
 *
 * The editor lists every field of a section, labelled in the teacher's
 * language, and saves only when the section still passes the lesson schema,
 * so an edit can never leave the lesson broken. IDs (stage, competency, SDG
 * target, rubric level) are not editable: the checks depend on them.
 */
import type { Dictionary } from "./i18n";
import { competencyName } from "./esd";
import { sectionSchema, type SectionId, type SectionValue } from "./sections";

export type Path = (string | number)[];
export type Field = { path: Path; key: string; kind: "text" | "number"; value: string | number; label: string };
export type EditStrings = Dictionary["results"]["edit"];

/** Fields that identify things rather than describe them. */
const LOCKED = new Set(["id", "stageId", "stageIds", "target", "level", "pathway", "testStatus", "picture", "space"]);
/** The only numbers a teacher edits. */
const NUMBER_FIELDS = new Set(["minutes", "responseLines"]);

export const pathKey = (path: Path) => path.join(".");

/** A copy of `value` with `next` put at `path`. */
export function setAt<T>(value: T, path: Path, next: unknown): T {
  if (path.length === 0) return next as T;
  const [head, ...rest] = path;
  const copy = (Array.isArray(value) ? [...value] : { ...(value as object) }) as Record<string | number, unknown>;
  copy[head!] = setAt(copy[head!], rest, next);
  return copy as T;
}

/** A readable name for one step of a path, using the item itself where that helps. */
function stepLabel(key: string | number, item: unknown, t: EditStrings, lang: "ms" | "en"): string {
  if (typeof key === "string") return t.fields[key as keyof EditStrings["fields"]] ?? key;
  const it = (item ?? {}) as Record<string, unknown>;
  if (typeof it.name === "string" && typeof it.minutes === "number") return it.name; // a 5E stage
  if (typeof it.target === "string") return `SDG ${it.target}`;
  if (typeof it.stageId === "string" && typeof it.evidence === "string" && typeof it.id === "string") {
    return competencyName(it.id, lang);
  }
  if (typeof it.level === "number") return `${t.level} ${it.level}`;
  return String(key + 1);
}

/** Every editable field of a section, in reading order, with a label. */
export function editableFields(section: SectionValue, t: EditStrings, lang: "ms" | "en"): Field[] {
  const out: Field[] = [];
  const keys = Object.keys(section);
  const walk = (value: unknown, path: Path, labels: string[]) => {
    const key = path[path.length - 1];
    if (typeof key === "string" && LOCKED.has(key)) return;
    if (typeof value === "string") {
      out.push({ path, key: pathKey(path), kind: "text", value, label: labels.join(" › ") });
    } else if (typeof value === "number") {
      if (typeof key === "string" && NUMBER_FIELDS.has(key)) {
        out.push({ path, key: pathKey(path), kind: "number", value, label: labels.join(" › ") });
      }
    } else if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, [...path, i], [...labels, stepLabel(i, item, t, lang)]));
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) walk(v, [...path, k], [...labels, stepLabel(k, v, t, lang)]);
    }
  };
  for (const k of keys) {
    // With one field in the section, its name is already the section's title.
    const labels = keys.length > 1 ? [stepLabel(k, undefined, t, lang)] : [];
    walk(section[k as keyof SectionValue], [k], labels);
  }
  return out;
}

/** Problems with an edited section, by field, in the teacher's language. Empty when it can be saved. */
export function validateSection(id: SectionId, value: SectionValue, t: EditStrings): Record<string, string> {
  const parsed = sectionSchema(id).safeParse(value);
  if (parsed.success) return {};
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = pathKey(issue.path as Path);
    if (errors[key]) continue;
    const i = issue as { code: string; maximum?: number | bigint; minimum?: number | bigint; origin?: string; type?: string };
    const isText = (i.origin ?? i.type) === "string";
    if (i.code === "too_big" && isText) errors[key] = t.tooLong.replace("{max}", String(i.maximum));
    else if (i.code === "too_small" && isText) errors[key] = t.empty;
    else if (i.code === "too_big") errors[key] = t.tooHigh.replace("{max}", String(i.maximum));
    else if (i.code === "too_small") errors[key] = t.tooLow.replace("{min}", String(i.minimum));
    else errors[key] = t.invalid;
  }
  return errors;
}
