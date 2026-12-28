/** The teacher's four actions (V3.1): where each leads, and the photograph that shows it. */
import type { SceneId } from "./scenes";

export const ACTIONS = [
  { id: "create", path: "/plan", scene: "create-3" },
  { id: "access", path: "/kit", scene: "access-3" },
  { id: "connect", path: "/connect", scene: "connect-3" },
  { id: "measure", path: "/measure", scene: "measure-2" },
] as const satisfies readonly { id: string; path: string; scene: SceneId }[];
/** The second way into CREATE: from a programme the school already runs. It is not a fifth pillar. */
export const PROGRAMME = { path: "/programme", scene: "measure-1" } as const satisfies { path: string; scene: SceneId };
/** The four stages of teaching, and which pages belong to each. Any stage can be opened on its own. */
export const STAGE_PATHS = ["/plan", "/kit", "/results", "/measure"] as const;
const PAGES: Record<string, { stage: 0 | 1 | 2 | 3; pillar: ActionId }> = {
  "/plan": { stage: 0, pillar: "create" }, "/programme": { stage: 0, pillar: "create" }, "/project": { stage: 0, pillar: "create" }, "/create": { stage: 0, pillar: "create" }, "/readiness": { stage: 0, pillar: "create" },
  "/kit": { stage: 1, pillar: "access" }, "/connect": { stage: 1, pillar: "connect" }, "/results": { stage: 2, pillar: "create" }, "/measure": { stage: 3, pillar: "measure" },
};
export const placeOf = (path: string) => PAGES[path] ?? null;
export type ActionId = (typeof ACTIONS)[number]["id"];
