import type { NextConfig } from "next";

/**
 * The screens are plain HTML files in /public (designed one by one).
 * Next.js serves them as they are, and adds the backend under /api.
 */
// index is not listed: it is served from home.html (see the rewrites below).
const SCREENS = "account|auth|business|dashboard|home|map|preview|privacy|resell|onboarding|terms|verify";

const nextConfig: NextConfig = {
  // The agent reads its caption skill from disk, so ship it with the AI routes.
  outputFileTracingIncludes: {
    "/api/ai/*": ["src/lib/ai/skills/**/*.md"],
  },
  turbopack: {
    // Keep Turbopack rooted here: a package-lock.json in a parent folder
    // otherwise makes Next warn and walk outside the repo.
    root: process.cwd(),
  },
  async headers() {
    return [
      {
        // Versioned folders (see public/vendor/README.md): safe to cache for a year,
        // so verification downloads its ~15 MB of checks only once per phone.
        source: "/vendor/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async rewrites() {
    return [
      // The site opens on the Bazar landing page (business.html) first.
      { source: "/", destination: "/business.html" },
      // The buyer Home lives in home.html. Vercel would serve a root
      // index.html before any rewrite, so the file is not named index.html.
      { source: "/index", destination: "/home.html" },
      { source: "/index.html", destination: "/home.html" },
      // Short addresses: /map -> /map.html, /resell -> /resell.html …
      { source: `/:screen(${SCREENS})`, destination: "/:screen.html" },
    ];
  },
};

export default nextConfig;
