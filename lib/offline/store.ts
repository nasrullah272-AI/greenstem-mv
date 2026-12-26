/**
 * Three separate facts, never mixed (SPEC 18.9):
 *   connection: can this device reach the GreenSTEM website right now?
 *   pack:       is the offline content downloaded, complete and ready?
 *   ai:         what happened the last time the AI service was used?
 * Being online does not mean the AI service works, so the app never says it does.
 */
import { PACK_URL } from "./config";
import { installPack, packSchema, readActivePack, removePacks, type OfflinePack } from "./pack";

export type Connection = "checking" | "online" | "offline";
export type AiState = "unchecked" | "worked" | "failed" | "mock";
export type PackState = {
  state: "checking" | "unsupported" | "none" | "downloading" | "ready";
  active: OfflinePack | null;
  updateAvailable: boolean;
  progress: { done: number; total: number } | null;
  /** The last download did not finish. Any earlier pack is still in use. */
  failed: boolean;
};
export type OfflineState = { connection: Connection; ai: AiState; pack: PackState };

const START: OfflineState = {
  connection: "checking",
  ai: "unchecked",
  pack: { state: "checking", active: null, updateAvailable: false, progress: null, failed: false },
};

let state = START;
let latest: OfflinePack | null = null;
const listeners = new Set<() => void>();
const set = (next: Partial<OfflineState>) => {
  state = { ...state, ...next };
  for (const l of listeners) l();
};
const setPack = (next: Partial<PackState>) => set({ pack: { ...state.pack, ...next } });

export const getOfflineState = () => state;
export const getServerOfflineState = () => START;
export function subscribeOffline(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const reportAi = (ai: AiState) => set({ ai });

const supported = () => "serviceWorker" in navigator && "caches" in window && Boolean(window.crypto?.subtle);

/** Asks our own site, because a browser can say "online" on Wi-Fi that has no internet. */
export async function checkConnection() {
  let connection: Connection = "offline";
  if (navigator.onLine) {
    try {
      const res = await fetch(PACK_URL, { method: "HEAD", cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(5000) });
      if (res.ok) connection = "online";
    } catch {
      // unreachable: offline
    }
  }
  const cameBack = connection === "online" && state.connection !== "online";
  if (connection !== state.connection) set({ connection });
  if (cameBack) await checkForUpdate();
}

async function checkForUpdate() {
  if (!supported()) return;
  try {
    const res = await fetch(PACK_URL, { cache: "no-store", redirect: "error" });
    latest = packSchema.parse(await res.json());
    const active = await readActivePack({ caches });
    if (state.pack.state !== "downloading") setPack({ updateAvailable: active !== null && active.version !== latest.version });
  } catch {
    // no answer: keep what we know
  }
}

async function refreshPack() {
  if (!supported()) return setPack({ state: "unsupported" });
  const active = await readActivePack({ caches }).catch(() => null);
  if (state.pack.state !== "downloading") setPack({ state: active ? "ready" : "none", active });
}

export async function downloadPack() {
  if (state.pack.state === "downloading") return;
  setPack({ state: "downloading", failed: false, progress: null });
  let failed = false;
  try {
    const res = await fetch(PACK_URL, { cache: "no-store", redirect: "error" });
    if (!res.ok) throw new Error(`pack list: ${res.status}`);
    latest = packSchema.parse(await res.json());
    await installPack(latest, { caches, fetch: window.fetch.bind(window) }, (done, total) => setPack({ progress: { done, total } }));
    // Asks the browser not to clear this content when space is short. It may refuse.
    await navigator.storage?.persist?.().catch(() => false);
  } catch {
    failed = true;
  }
  const active = await readActivePack({ caches }).catch(() => null);
  setPack({ state: active ? "ready" : "none", active, failed, progress: null, updateAvailable: active !== null && latest !== null && active.version !== latest.version });
  if (failed) await checkConnection();
}

export async function removePack() {
  await removePacks({ caches });
  setPack({ state: "none", active: null, updateAvailable: false, failed: false });
}

let started = false;
/** Called once, by components/offline/OfflineBoot.tsx. */
export function startOffline() {
  if (started) return;
  started = true;
  if (supported()) navigator.serviceWorker.register("/sw.js").catch(() => setPack({ state: "unsupported" }));
  void refreshPack();
  void checkConnection();
  window.addEventListener("online", () => void checkConnection());
  window.addEventListener("offline", () => void checkConnection());
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && void checkConnection());
  setInterval(() => document.visibilityState === "visible" && void checkConnection(), 30_000);
}
