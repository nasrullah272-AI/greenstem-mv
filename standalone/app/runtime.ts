/** Stands in for lib/runtime.ts: this copy never has a server, whatever the laptop's Wi-Fi says. */
export const STANDALONE = true;
export const setAddress = (path: string) => window.history.replaceState(null, "", `#${path}`);
