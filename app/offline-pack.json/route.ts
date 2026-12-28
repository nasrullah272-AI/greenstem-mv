/**
 * The offline pack list, written once at build time (ARCHITECTURE 5.4). It is a
 * static file, not a running service: no request ever executes this code.
 *
 * Production never lists a lesson on SAMPLE curriculum (SPEC 8.3).
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import exemplarsJson from "@/data/exemplars.json";
import { allLists, isProductionDeployment } from "@/lib/curriculum";
import { OFFLINE_PAGES } from "@/lib/offline/config";
import { packLessons } from "@/lib/offline/lessons";
import type { OfflinePack } from "@/lib/offline/pack";

export const dynamic = "force-static";

const root = process.cwd();
const sha = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");

function filesIn(dir: string, urlPrefix: string): OfflinePack["files"] {
  const full = join(/* turbopackIgnore: true */ root, dir);
  if (!existsSync(full)) return [];
  return readdirSync(full, { recursive: true, withFileTypes: true })
    // Next.js rewrites its two manifests after this list is made, and no screen here uses them.
    .filter((e) => e.isFile() && !e.name.endsWith(".map") && !["_ssgManifest.js", "_buildManifest.js"].includes(e.name))
    .map((e) => {
      const path = join(e.parentPath, e.name);
      const data = readFileSync(path);
      return { url: urlPrefix + path.slice(full.length).replaceAll("\\", "/"), sha256: sha(data), bytes: data.length };
    })
    .sort((a, b) => (a.url < b.url ? -1 : 1));
}

export function GET() {
  const files = [...filesIn(".next/static", "/_next/static"), ...filesIn("public/images", "/images"), ...filesIn("public/icons", "/icons"), ...filesIn("public/toolkit", "/toolkit")];
  const lessons = packLessons(exemplarsJson, { production: isProductionDeployment() });
  const curriculum = allLists();
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local";
  const builtAt = new Date().toISOString();
  const version = sha(JSON.stringify([commit, commit === "local" ? builtAt : "", files, lessons, curriculum, OFFLINE_PAGES])).slice(0, 12);
  return Response.json({ version, commit, builtAt, pages: [...OFFLINE_PAGES], files, lessons, curriculum } satisfies OfflinePack);
}
