import type { NextConfig } from "next";

// The Python backend owns /api/*. On Vercel the top-level rewrite in the repo's
// vercel.json routes it there before this app sees the request. In local
// development this app proxies /api/* to the backend running on port 8000
// (set BACKEND_DEV_URL to point the proxy somewhere else).
const LOCAL_BACKEND = process.env.BACKEND_DEV_URL ?? "http://127.0.0.1:8000";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Cache Components and Partial Prefetching are deliberately off: every data
  // page is rendered per request with `await connection()` and a `loading.tsx`.
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [{ source: "/api/:path*", destination: `${LOCAL_BACKEND}/api/:path*` }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
