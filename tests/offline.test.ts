import { createHash, webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { beforeEach, describe, expect, it } from "vitest";
import exemplarsJson from "../data/exemplars.json";
import { ACTIVE_KEY, META_CACHE, OFFLINE_PAGES, storedKey } from "../lib/offline/config";
import { packLessons } from "../lib/offline/lessons";
import { expectedEntries, installPack, packSchema, readActivePack, type OfflinePack } from "../lib/offline/pack";
import { labelWhenReopened, readable, type SavedLesson } from "../lib/offline/saved";
import { OFFLINE_TEXT } from "../lib/i18n/offline";

/** A small in-memory stand-in for the browser's Cache API. */
class FakeCache {
  entries = new Map<string, Response>();
  async match(key: string) { return this.entries.get(key)?.clone(); }
  async put(key: string, res: Response) { this.entries.set(key, res); }
  async keys() { return [...this.entries.keys()]; }
}
class FakeCaches {
  all = new Map<string, FakeCache>();
  async has(n: string) { return this.all.has(n); }
  async open(n: string) { if (!this.all.has(n)) this.all.set(n, new FakeCache()); return this.all.get(n)!; }
  async delete(n: string) { return this.all.delete(n); }
  async keys() { return [...this.all.keys()]; }
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const pack = (version: string, body = "file"): OfflinePack =>
  packSchema.parse({
    version, commit: "local", builtAt: "2026-12-26T00:00:00Z", pages: [...OFFLINE_PAGES],
    files: ["/images/a.jpg", "/_next/static/b.js"].map((url) => ({ url, sha256: sha(body + url), bytes: 1 })),
    lessons: packLessons(exemplarsJson, { production: false }),
  });
/** A website that serves everything in the pack; `break` can spoil one address. */
const site = (body = "file", spoil: (url: string) => Response | "cut" | undefined = () => undefined) =>
  (async (url: string, init?: RequestInit) => {
    const bad = spoil(url);
    if (bad === "cut") throw new TypeError("Failed to fetch");
    if (bad) return bad;
    if (url.startsWith("/images") || url.startsWith("/_next")) return new Response(body + url);
    const rsc = new Headers(init?.headers).get("RSC") === "1";
    return new Response("screen", { headers: { "content-type": rsc ? "text/x-component" : "text/html", vary: "rsc" } });
  }) as unknown as typeof fetch;

let store: FakeCaches;
const tools = (f: typeof fetch) => ({ caches: store as unknown as CacheStorage, fetch: f });
beforeEach(() => {
  store = new FakeCaches();
  globalThis.crypto ??= webcrypto as Crypto;
});

describe("offline pack (T14b)", () => {
  it("is in use only once every item is stored", async () => {
    expect(await readActivePack(tools(site()))).toBeNull();
    await installPack(pack("a".repeat(12)), tools(site()));
    const active = await readActivePack(tools(site()));
    expect(active?.version).toBe("a".repeat(12));
    expect((await (await store.open("greenstem-pack-" + "a".repeat(12))).keys()).length).toBe(expectedEntries(active!));
  });

  it.each([
    ["the connection is cut", "cut" as const],
    ["a file is damaged", new Response("damaged")],
    ["the server fails", new Response("no", { status: 500 })],
  ])("keeps the old pack when an update stops because %s", async (_why, bad) => {
    await installPack(pack("a".repeat(12)), tools(site()));
    const update = installPack(pack("b".repeat(12), "new"), tools(site("new", (u) => (u === "/images/a.jpg" ? bad : undefined))));
    await expect(update).rejects.toThrow();
    expect((await readActivePack(tools(site())))?.version).toBe("a".repeat(12));
    expect(await store.has("greenstem-pack-" + "b".repeat(12))).toBe(false);
  });

  it("a complete update replaces the old pack", async () => {
    await installPack(pack("a".repeat(12)), tools(site()));
    await installPack(pack("b".repeat(12), "new"), tools(site("new")));
    expect((await readActivePack(tools(site())))?.version).toBe("b".repeat(12));
    expect((await store.keys()).filter((k) => k.startsWith("greenstem-pack-"))).toHaveLength(1);
  });

  it("refuses a sign-in page served in place of a screen file, and is 'not ready' if the browser cleared part of it", async () => {
    const login = (u: string) => (u.includes("_rsc") ? new Response("<html>", { headers: { "content-type": "text/html" } }) : undefined);
    await expect(installPack(pack("a".repeat(12)), tools(site("file", login)))).rejects.toThrow();
    await installPack(pack("a".repeat(12)), tools(site()));
    (await store.open("greenstem-pack-" + "a".repeat(12))).entries.delete("/images/a.jpg");
    expect(await readActivePack(tools(site()))).toBeNull();
  });

  it("production carries no lesson unless it is reviewed and on a validated record", () => {
    expect(packLessons(exemplarsJson, { production: true })).toEqual([]);
    const reviewed = structuredClone(exemplarsJson) as unknown as { reviewStatus: string; reviewer: string; date: string; lesson: { curriculum: { validationStatus: string } } }[];
    Object.assign(reviewed[0]!, { reviewStatus: "reviewed", reviewer: "Dr Contoh", date: "2027-01-01" });
    expect(packLessons(reviewed, { production: true })).toEqual([]);
    reviewed[0]!.lesson.curriculum.validationStatus = "validated";
    expect(packLessons(reviewed, { production: true })).toHaveLength(1);
  });
});

describe("service worker (T14b)", () => {
  const source = readFileSync("public/sw.js", "utf8");
  type FetchEvent = { request: { url: string; method: string; mode: string; cache: string; headers: Headers }; respondWith: (r: Promise<Response>) => void };
  const handlers: Record<string, (e: FetchEvent) => void> = {};
  const self = { addEventListener: (n: string, f: (e: FetchEvent) => void) => (handlers[n] = f), location: { origin: "https://x.test" } };
  const ask = (path: string, over: Partial<FetchEvent["request"]> = {}, net?: () => Promise<Response>) => {
    vm.runInNewContext(source, { self, caches: store, URL, URLSearchParams, Response, setTimeout, clearTimeout, encodeURIComponent, fetch: net ?? (async () => { throw new TypeError("offline"); }) });
    let answer: Promise<Response> | null = null;
    handlers.fetch!({ request: { url: "https://x.test" + path, method: "GET", mode: "cors", cache: "default", headers: new Headers(), ...over }, respondWith: (r) => (answer = r) });
    return answer as Promise<Response> | null;
  };

  it("never writes to storage and shares its names with the app", () => {
    expect(source).not.toMatch(/\.put\(|\.add\(|\.addAll\(|indexedDB/);
    expect(source).toContain(`"${META_CACHE}"`);
    expect(source).toContain(`"${ACTIVE_KEY}"`);
  });

  it("leaves AI and other API requests, posts, other sites and pack downloads alone", () => {
    expect(ask("/api/generate", { method: "POST" })).toBeNull();
    expect(ask("/api/curriculum?form=2")).toBeNull();
    expect(ask("/create", { method: "POST" })).toBeNull();
    expect(ask("/images/a.jpg", { cache: "no-store" })).toBeNull();
    expect(ask("", { url: "https://other.test/x.js" })).toBeNull();
  });

  it("offline, opens the stored screen in the right language", async () => {
    await installPack(pack("a".repeat(12)), tools(site()));
    const cache = await store.open("greenstem-pack-" + "a".repeat(12));
    await cache.put(storedKey("page", "/results", "en"), new Response("english results"));
    expect(await (await ask("/results?lang=en", { mode: "navigate" })!).text()).toBe("english results");
    expect(await (await ask("/results", { mode: "navigate" })!).text()).toBe("screen");
  });

  it("online, uses the website and not the stored copy", async () => {
    await installPack(pack("a".repeat(12)), tools(site()));
    expect(await (await ask("/results", { mode: "navigate" }, async () => new Response("live"))!).text()).toBe("live");
  });
});

describe("lessons saved on the device (T14b)", () => {
  const { exemplar, input } = packLessons(exemplarsJson, { production: false })[0]!;
  const record = (over: Partial<SavedLesson> = {}): SavedLesson => ({
    id: "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90", savedAt: "2026-12-26T10:00:00.000Z", lesson: exemplar.lesson, input, reference: "GS-TEST", label: { origin: "mock" }, edited: [], ...over,
  });

  it("reads valid records newest first, and counts damaged or unexpected ones instead of showing them", () => {
    const newer = record({ id: "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b91", savedAt: "2026-12-26T11:00:00.000Z" });
    const { lessons, damaged } = readable([record(), newer, { id: "x" }, { ...record(), studentName: "A" }]);
    expect(lessons.map((l) => l.id)).toEqual([newer.id, record().id]);
    expect(damaged).toBe(2);
  });

  it("reopens a new AI draft as a previously generated one, and changes no other label", () => {
    expect(labelWhenReopened({ origin: "new_ai_draft" })).toEqual({ origin: "prior_ai_draft" });
    expect(labelWhenReopened({ origin: "mock" })).toEqual({ origin: "mock" });
  });

  it("is written from one place only: the panel that shows the warning first", () => {
    const panel = readFileSync("components/offline/SavePanel.tsx", "utf8");
    expect(panel.indexOf("t.privacy}")).toBeLessThan(panel.indexOf("t.saveConfirm"));
    for (const f of ["components/LessonState.tsx", "components/LessonForm.tsx", "components/results/ResultsView.tsx", "components/results/SectionTools.tsx"]) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/saveLesson|localStorage|indexedDB/);
    }
  });

  it.each(["ms", "en"] as const)("never claims zero risk, or that online means AI works (%s)", (lang) => {
    const t = OFFLINE_TEXT[lang];
    expect(JSON.stringify(t)).not.toMatch(/tiada risiko|no risk|zero risk|selamat sepenuhnya|completely safe/i);
    expect(t.aiText.unchecked).toMatch(/tidak bermakna|does not mean/);
    expect(t.notOnServer).toMatch(/pelayan GreenSTEM|GreenSTEM servers/);
  });
});
