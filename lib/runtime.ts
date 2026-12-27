/** True only in the standalone file, where standalone/app/runtime.ts takes this file's place. */
export const STANDALONE: boolean = false;
/** Changes the address at once, without asking the server or drawing the page again. */
export const setAddress = (path: string) => window.history.replaceState(null, "", path);
