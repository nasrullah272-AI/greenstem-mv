import type { NextConfig } from "next";

/**
 * Security headers (TICKETS T11, F12).
 *
 * Content-Security-Policy: everything comes from this site. Next.js needs inline
 * scripts to start the page and the screens use inline styles, so those are
 * allowed; no eval, no plugins, no other sites, and nobody may frame the app.
 * vercel.live is allowed only so Vercel's preview toolbar keeps working.
 * YouTube links are ordinary links to youtube.com and are not affected.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "style-src 'self' 'unsafe-inline' https://vercel.live",
  "img-src 'self' data: blob: https://vercel.live https://vercel.com",
  "font-src 'self' data: https://vercel.live",
  "connect-src 'self' https://vercel.live wss://*.pusher.com",
  "frame-src https://vercel.live",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Do not advertise the framework in response headers.
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // A lesson is one teacher's work: never stored by a browser or a proxy cache.
      { source: "/api/generate", headers: [{ key: "Cache-Control", value: "no-store" }] },
      { source: "/api/regenerate", headers: [{ key: "Cache-Control", value: "no-store" }] },
      // The browser must always see a new service worker or pack list straight away (T14b).
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/offline-pack.json", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
