import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Next.js hydrates via inline scripts (__next_f.push), so script-src and
// style-src need 'unsafe-inline' unless we move to per-request nonces (which
// forces every page to render dynamically). 'unsafe-eval' is dev-only —
// React uses eval for debugging there.
const apiOrigins = [
  process.env.NEXT_PUBLIC_API_URL
    ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
    : "http://localhost:8000",
  "http://localhost:8000",
  "https://acada-cooperative-api.onrender.com",
];

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${[...new Set(apiOrigins)].join(" ")}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    // Required in Next.js 16 — restricts which quality values the optimizer accepts.
    qualities: [50, 75, 90, 100],
  },
  async headers() {
    return [
      {
        source: "/:all",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;