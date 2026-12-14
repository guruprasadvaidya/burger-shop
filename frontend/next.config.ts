import type { NextConfig } from "next";

// Where the Express backend lives. Local: http://localhost:8000. Production: the Render URL.
// Server-side only (no NEXT_PUBLIC_ prefix): the browser never needs to know it.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Same-origin proxy: the browser calls /api/... on THIS site, and Next forwards it to the backend.
  // Why: the auth cookie is SameSite=Lax. On Vercel + Render (two different sites), a direct
  // browser -> Render call would not carry the cookie. Through this proxy, the cookie belongs to our own domain.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
