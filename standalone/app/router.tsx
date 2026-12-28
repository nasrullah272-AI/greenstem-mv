/**
 * Stands in for Next.js navigation, links and images in the standalone file. The page is kept in
 * the address after "#", so Back, Forward and Refresh work from a folder or a USB drive.
 */
import { useSyncExternalStore, type ComponentProps, type CSSProperties } from "react";
import images from "virtual:greenstem-images";

export type Route = { path: string; query: URLSearchParams; anchor: string | null };
const read = (): Route => {
  const raw = window.location.hash.startsWith("#/") ? window.location.hash.slice(1) : "/";
  const [address = "/", anchor = null] = raw.split("#") as [string, string | undefined];
  const [path = "/", query = ""] = address.split("?");
  return { path, query: new URLSearchParams(query), anchor: anchor ?? null };
};
let route = read();
const listeners = new Set<() => void>();
const changed = () => {
  route = read();
  for (const l of listeners) l();
};
window.addEventListener("hashchange", changed);
export const useRoute = () => useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), () => route);

const router = {
  push(href: string) {
    window.location.hash = href;
  },
  replace(href: string) {
    window.history.replaceState(null, "", `#${href}`);
    changed();
  },
  prefetch() {},
  refresh() {},
  back: () => window.history.back(),
};
export const useRouter = () => router;

export default function Link({ href, ...rest }: ComponentProps<"a"> & { href: string }) {
  return <a href={href.startsWith("/") ? `#${href}` : href} {...rest} />;
}

/** Pictures travel inside the file. */
export function Image({ src, alt, fill, className, title, width, height, onLoad }: ComponentProps<"img"> & { src: string; alt: string; fill?: boolean; priority?: boolean }) {
  const style: CSSProperties | undefined = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : undefined;
  // eslint-disable-next-line @next/next/no-img-element
  return <img onLoad={onLoad} src={images[src] ?? ""} alt={alt} style={style} className={className} title={title} width={width} height={height} />;
}

/** Links such as "#guide" move within the page; only addresses that start with "#/" change the page. */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
  el.scrollIntoView({ block: "start" });
  if (el.tabIndex === -1) el.focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  const a = e.target instanceof Element ? e.target.closest("a") : null;
  const href = a?.getAttribute("href");
  if (!href?.startsWith("#") || href.startsWith("#/")) return;
  e.preventDefault();
  goTo(decodeURIComponent(href.slice(1)));
});
