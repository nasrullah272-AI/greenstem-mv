/** The teacher's four actions (V3.1): where each leads, and the photograph that shows it. */
import type { SceneId } from "./scenes";

export const ACTIONS = [
  { id: "create", path: "/create", scene: "create-3" },
  { id: "access", path: "/kit", scene: "access-3" },
  { id: "connect", path: "/connect", scene: "connect-3" },
  { id: "measure", path: "/measure", scene: "measure-2" },
] as const satisfies readonly { id: string; path: string; scene: SceneId }[];
/** The second way into CREATE: from a programme the school already runs. It is not a fifth pillar. */
export const PROGRAMME = { path: "/programme", scene: "measure-1" } as const satisfies { path: string; scene: SceneId };
export type ActionId = (typeof ACTIONS)[number]["id"];
