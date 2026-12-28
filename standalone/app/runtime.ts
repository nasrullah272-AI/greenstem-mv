import files from "virtual:greenstem-files";

/** Stands in for lib/runtime.ts: this copy never has a server, whatever the laptop's Wi-Fi says. */
export const STANDALONE = true;
export const setAddress = (path: string) => window.history.replaceState(null, "", `#${path}`);
/** Toolkit files travel inside this copy. */
export async function fileBlob(path: string): Promise<Blob> {
  const data = files[path];
  if (!data) throw new Error("file: missing");
  const [type, text] = data.split(";base64,") as [string, string];
  return new Blob([Uint8Array.from(atob(text), (c) => c.charCodeAt(0))], { type: type.slice(5) });
}
