import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static copy (used for the preview link).
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(staticExport ? { output: "export" as const, trailingSlash: true, assetPrefix: "/app" } : {}),
  async headers() {
    if (staticExport) return [];
    return [
      {
        // Textures never change between releases: cache them for a year.
        source: "/textures/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Planet sounds (~3.9 MB): cache for 30 days instead of re-checking every visit.
        source: "/sounds/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
