/** The teacher's four actions (V3.1): where each leads, and the photographs that may show it, best first. */
import type { SceneId } from "./scenes";

export const ACTIONS = [
  { id: "create", path: "/project", scenes: ["create-3", "create-4"] },
  { id: "access", path: "/kit", scenes: ["access-3", "access-1"] },
  { id: "connect", path: "/connect", scenes: ["connect-3"] },
  { id: "measure", path: "/measure", scenes: ["measure-1"] },
] as const satisfies readonly { id: string; path: string; scenes: readonly SceneId[] }[];
export type ActionId = (typeof ACTIONS)[number]["id"];
