import type { NextConfig } from "next";
import legacy from "./content/legacy-urls.json";

const isDev = process.env.NODE_ENV !== "production";

/*
  Content Security Policy without nonces: every page is statically generated, so there is
  no request to attach a nonce to (see node_modules/next/dist/docs/app/guides/content-security-policy.md).
  'unsafe-inline' is still needed for Next's inline bootstrap scripts; everything else is
  locked to this origin, plus the Google Maps embed on /contact/.
*/
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-src https://maps.google.com https://www.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  // The old WordPress site used trailing slashes (/about-us/); keep them so existing links still match.
  trailingSlash: true,
  poweredByHeader: false,
  // Let phones on the local network load dev assets (otherwise the page loads without JavaScript).
  allowedDevOrigins: ["192.168.1.51", "*.local"],
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // One canonical host: www.pragashfoundation.org → pragashfoundation.org (same path).
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "www.pragashfoundation.org" }],
        destination: "https://pragashfoundation.org/:path*",
        permanent: true,
      },
      ...legacy.redirects.map((r) => ({ ...r, permanent: true })),
    ];
  },
  async rewrites() {
    // Spam posts injected into the old site, and the retired shop, answer 410 Gone.
    return {
      beforeFiles: legacy.gone.map((source) => ({ source, destination: "/api/gone" })),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
