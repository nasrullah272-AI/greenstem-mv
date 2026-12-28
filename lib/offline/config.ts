/**
 * Names shared by the offline code (ARCHITECTURE 5.4).
 * public/sw.js is a plain file and repeats the same strings; tests/offline.test.ts
 * checks that the two agree.
 */
export const META_CACHE = "greenstem-meta";
export const PACK_PREFIX = "greenstem-pack-";
export const ACTIVE_KEY = "/__offline/active";
export const MANIFEST_KEY = "/__offline/manifest";
export const PACK_URL = "/offline-pack.json";

/** The screens that work offline. Anything else needs the internet. */
export const OFFLINE_PAGES = ["/", "/plan", "/programme", "/project", "/readiness", "/create", "/results", "/kit", "/connect", "/measure", "/decide", "/offline", "/showcase"] as const;

export type StoredKind = "page" | "rsc";

/** Where a stored screen lives in the cache. "rsc" is what the app fetches when moving between screens. */
export function storedKey(kind: StoredKind, path: string, lang: "ms" | "en"): string {
  return `/__offline/${kind}?path=${encodeURIComponent(path)}&lang=${lang}`;
}
