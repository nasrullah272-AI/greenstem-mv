/** True only in the standalone file, where standalone/app/runtime.ts takes this file's place. */
export const STANDALONE: boolean = false;
/** Changes the address at once, without asking the server or drawing the page again. */
export const setAddress = (path: string) => window.history.replaceState(null, "", path);
/** The bytes of a toolkit file. A page request, so it also works from the downloaded offline content. */
export async function fileBlob(path: string): Promise<Blob> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`file: ${res.status}`);
  return res.blob();
}
