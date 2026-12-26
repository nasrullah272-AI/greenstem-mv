import type { MetadataRoute } from "next";
import { IDENTITY } from "@/lib/identity";

/** Lets a browser install GreenSTEM as an app (T14b). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${IDENTITY.brand}: ${IDENTITY.strapline}`,
    short_name: IDENTITY.brand,
    description: `${IDENTITY.system}. ${IDENTITY.status}.`,
    lang: "ms",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f3f8f2",
    theme_color: "#0b2e1c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
