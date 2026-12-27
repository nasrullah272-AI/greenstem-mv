/**
 * The versioned offline pack: download, check, switch over (ARCHITECTURE 5.4).
 *
 * - Allowlist: only files and screens named in the pack are ever stored.
 * - Every file is checked against its SHA-256 from the build.
 * - A new pack goes into its own cache. The old one stays in use until the new
 *   one is complete, so an interrupted update cannot break a working pack.
 *
 * fetch and caches are passed in, so tests can interrupt a download on purpose.
 */
import { z } from "zod";
import { curriculumListsSchema } from "../curriculum-lists";
import { exemplarSchema, lessonInputSchema } from "../schema";
import { ACTIVE_KEY, MANIFEST_KEY, META_CACHE, PACK_PREFIX, storedKey } from "./config";

export const packSchema = z
  .object({
    version: z.string().regex(/^[0-9a-f]{12}$/),
    commit: z.string().max(40),
    builtAt: z.string(),
    pages: z.array(z.string().startsWith("/")).min(1),
    files: z.array(z.object({ url: z.string().startsWith("/"), sha256: z.string().length(64), bytes: z.number() }).strict()),
    /** Ready-made lessons. Always empty on production until a reviewed lesson on validated curriculum exists. */
    lessons: z.array(z.object({ exemplar: exemplarSchema, input: lessonInputSchema }).strict()),
    /** Topic and standard lists, so the form and Classroom Readiness work offline. Optional: older packs have none. */
    curriculum: curriculumListsSchema.optional(),
  })
  .strict();
export type OfflinePack = z.infer<typeof packSchema>;

type Tools = { caches: CacheStorage; fetch: typeof fetch };
const LANGS = ["ms", "en"] as const;

/** How many entries a complete pack holds: files, each screen twice per language, and the pack list. */
export const expectedEntries = (p: OfflinePack) => p.files.length + p.pages.length * LANGS.length * 2 + 1;

async function sha256(data: ArrayBuffer): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Keeps the headers that matter (security policy, type); drops those that describe the network copy. */
function storable(res: Response, body: ArrayBuffer): Response {
  const headers = new Headers(res.headers);
  for (const h of ["content-encoding", "content-length", "transfer-encoding", "vary", "set-cookie", "cache-control", "etag"]) headers.delete(h);
  return new Response(body, { status: 200, headers });
}

/** The pack in use, or null if there is none or the browser has cleared part of it. */
export async function readActivePack({ caches }: Pick<Tools, "caches">): Promise<OfflinePack | null> {
  if (!(await caches.has(META_CACHE))) return null;
  const pointer = await (await caches.open(META_CACHE)).match(ACTIVE_KEY);
  if (!pointer) return null;
  const { cache: name } = (await pointer.json()) as { cache: string };
  if (!(await caches.has(name))) return null;
  const cache = await caches.open(name);
  const stored = await cache.match(MANIFEST_KEY);
  if (!stored) return null;
  const pack = packSchema.safeParse(await stored.json());
  if (!pack.success) return null;
  return (await cache.keys()).length >= expectedEntries(pack.data) ? pack.data : null;
}

/** Downloads a pack and makes it the one in use. Throws, changing nothing, if any part fails. */
export async function installPack(pack: OfflinePack, tools: Tools, onProgress: (done: number, total: number) => void = () => {}) {
  const { caches } = tools;
  const name = PACK_PREFIX + pack.version;
  const current = await readActivePack(tools);
  if (current?.version === pack.version) return;

  await caches.delete(name); // leftovers of an earlier interrupted attempt; never the pack in use
  const cache = await caches.open(name);
  const get = async (url: string, headers: Record<string, string> = {}) => {
    // "no-store" also tells the service worker to stay out of the way.
    const res = await tools.fetch(url, { cache: "no-store", credentials: "same-origin", redirect: "error", headers });
    if (!res.ok) throw new Error(`pack: ${res.status} for ${url}`);
    return { res, body: await res.arrayBuffer() };
  };

  const jobs: (() => Promise<void>)[] = [];
  for (const file of pack.files) {
    jobs.push(async () => {
      const { res, body } = await get(file.url);
      if ((await sha256(body)) !== file.sha256) throw new Error(`pack: checksum of ${file.url}`);
      await cache.put(file.url, storable(res, body));
    });
  }
  for (const path of pack.pages) {
    for (const lang of LANGS) {
      const url = lang === "en" ? `${path}?lang=en` : path;
      jobs.push(async () => {
        const { res, body } = await get(url);
        if (!res.headers.get("content-type")?.includes("text/html")) throw new Error(`pack: ${url} is not a page`);
        await cache.put(storedKey("page", path, lang), storable(res, body));
      });
      jobs.push(async () => {
        // Next.js redirects a screen-data request that lacks the "_rsc" marker.
        const { res, body } = await get(`${url}${url.includes("?") ? "&" : "?"}_rsc`, { RSC: "1" });
        if (!res.headers.get("content-type")?.includes("text/x-component")) throw new Error(`pack: ${url} has no screen data`);
        await cache.put(storedKey("rsc", path, lang), storable(res, body));
      });
    }
  }

  try {
    let done = 0;
    let next = 0;
    const worker = async () => {
      while (next < jobs.length) {
        await jobs[next++]!();
        onProgress(++done, jobs.length);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    await cache.put(MANIFEST_KEY, Response.json(pack));
    if ((await cache.keys()).length < expectedEntries(pack)) throw new Error("pack: incomplete");
  } catch (error) {
    await caches.delete(name);
    throw error;
  }

  // Only now does the new pack replace the old one.
  await (await caches.open(META_CACHE)).put(ACTIVE_KEY, Response.json({ cache: name }));
  for (const other of await caches.keys()) if (other.startsWith(PACK_PREFIX) && other !== name) await caches.delete(other);
}

export async function removePacks({ caches }: Pick<Tools, "caches">) {
  await caches.delete(META_CACHE);
  for (const name of await caches.keys()) if (name.startsWith(PACK_PREFIX)) await caches.delete(name);
}
