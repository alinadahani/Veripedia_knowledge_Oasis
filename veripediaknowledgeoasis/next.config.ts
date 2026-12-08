import type { NextConfig } from "next";

// Static export: `npm run build` writes a fully static site to ./out,
// which can be uploaded as-is to any static host (e.g. Hostinger public_html).
const nextConfig: NextConfig = {
  output: "export",
  // Emit /browse/index.html etc. so Apache serves clean URLs without rewrites.
  trailingSlash: true,
  // No Node.js image optimizer on static hosting.
  images: { unoptimized: true },
};

export default nextConfig;
