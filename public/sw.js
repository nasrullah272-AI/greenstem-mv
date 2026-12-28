/*
 * GreenSTEM service worker (TICKETS T14b, ARCHITECTURE 5.4). Written by hand, no library.
 *
 * It only READS the downloaded offline pack. It never stores anything itself:
 * the pack downloader (lib/offline/pack.ts) is the only writer, from a fixed list.
 * Requests to /api/ are never touched, so AI replies cannot be cached here.
 */
const META_CACHE = "greenstem-meta";
const ACTIVE_KEY = "/__offline/active";
const SLOW_MS = 8000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

async function activePack() {
  if (!(await caches.has(META_CACHE))) return null;
  const pointer = await (await caches.open(META_CACHE)).match(ACTIVE_KEY);
  if (!pointer) return null;
  const { cache } = await pointer.json();
  return (await caches.has(cache)) ? caches.open(cache) : null;
}
async function stored(key) {
  const pack = await activePack();
  return pack ? pack.match(key, { ignoreVary: true }) : undefined;
}
const storedKey = (kind, url) =>
  `/__offline/${kind}?path=${encodeURIComponent(url.pathname)}&lang=${url.searchParams.get("lang") === "en" ? "en" : "ms"}`;

/** The network first; the stored copy if the network fails, or is very slow. */
async function networkFirst(request, key, otherwise) {
  const network = fetch(request);
  network.catch(() => {}); // handled below; avoids a second, unhandled report
  let timer;
  const slow = new Promise((resolve) => (timer = setTimeout(resolve, SLOW_MS, null)));
  try {
    const answer = await Promise.race([network, slow]);
    if (answer) return answer;
    return (await stored(key)) ?? (await network);
  } catch {
    return (await stored(key)) ?? otherwise();
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || request.cache === "no-store") return;

  if (request.mode === "navigate") {
    const lang = url.searchParams.get("lang") === "en" ? "?lang=en" : "";
    event.respondWith(
      networkFirst(request, storedKey("page", url), async () =>
        // An address that is not stored: show the offline screen instead of the browser's error page.
        url.pathname !== "/offline" && (await stored(storedKey("page", new URL(`/offline${lang}`, url))))
          ? Response.redirect(`/offline${lang}`)
          : Response.error(),
      ),
    );
  } else if (request.headers.get("RSC") === "1") {
    event.respondWith(networkFirst(request, storedKey("rsc", url), () => Response.error()));
  } else if (url.pathname.startsWith("/_next/static/")) {
    // These names contain a fingerprint of their content, so the stored copy is always right.
    event.respondWith(stored(url.pathname).then((hit) => hit ?? fetch(request)));
  } else if (url.pathname === "/_next/image") {
    event.respondWith(networkFirst(request, url.searchParams.get("url") ?? "/", () => Response.error()));
  } else if (url.pathname.startsWith("/images/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/toolkit/")) {
    event.respondWith(networkFirst(request, url.pathname, () => Response.error()));
  }
});
