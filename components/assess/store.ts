import { useSyncExternalStore } from "react";
import type { PbdRecord } from "@/lib/pbd-record";

/**
 * The class being assessed, in this tab's memory, so that looking back at the plan loses nothing. It reaches the device only
 * when the teacher presses Save, and never leaves it.
 */
/** cut: names beyond the limit that were left out of a list. */
type Open = { record: PbdRecord; saved: boolean; cut?: number } | null;
let now: Open = null;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
export const setOpen = (value: Open) => {
  now = value;
  listeners.forEach((f) => f());
};
export const change = (value: Partial<PbdRecord>) => now && setOpen({ record: { ...now.record, ...value }, saved: false });
export const useOpenRecord = () => useSyncExternalStore(subscribe, () => now, () => null);
