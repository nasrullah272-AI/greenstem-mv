/**
 * Lets Node run the app's own TypeScript files when building the standalone
 * lesson, so it uses the same lesson data, labels, slides and components as the
 * app. Uses only the TypeScript package the project already has; no new library.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TRY = ["", ".ts", ".tsx", ".mjs", "/index.ts", "/index.tsx"];
const LINK_STUB = new URL("./link.ts", import.meta.url).href;

registerHooks({
  resolve(specifier, context, next) {
    // The standalone page has one screen, so the app's page links become plain anchors.
    if (specifier === "next/link") return { url: LINK_STUB, shortCircuit: true };
    const fromApp = context.parentURL?.startsWith("file:") && !context.parentURL.includes("/node_modules/");
    if (fromApp && (specifier.startsWith("@/") || specifier.startsWith("."))) {
      const base = specifier.startsWith("@/") ? join(ROOT, specifier.slice(2)) : join(dirname(fileURLToPath(context.parentURL)), specifier);
      const file = TRY.map((x) => base + x).find((p) => existsSync(p) && statSync(p).isFile());
      if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith("file:") && !url.includes("/node_modules/")) {
      const path = fileURLToPath(url);
      if (/\.tsx?$/.test(path)) {
        const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
          fileName: path,
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
        });
        return { format: "module", shortCircuit: true, source: outputText };
      }
      if (path.endsWith(".json")) return { format: "module", shortCircuit: true, source: `export default ${readFileSync(path, "utf8")}` };
    }
    return next(url, context);
  },
});
