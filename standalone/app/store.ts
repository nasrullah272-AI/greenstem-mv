/** Stands in for lib/offline/store.ts: the content is already inside the file, and the AI service is never reachable. */
import pack from "virtual:greenstem-pack";
import type { OfflineState } from "@/lib/offline/store";

const state: OfflineState = { connection: "offline", ai: "unchecked", pack: { state: "ready", active: pack, updateAvailable: false, progress: null, failed: false } };
export const getOfflineState = () => state;
export const getServerOfflineState = () => state;
export const subscribeOffline = () => () => undefined;
export const reportAi = () => undefined;
export const checkConnection = async () => undefined;
