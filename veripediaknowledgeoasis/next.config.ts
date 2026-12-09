import type { NextConfig } from "next";
import { BASE_PATH } from "./src/basePath";

// Static export: `npm run build` writes a fully static site to ./out, which is
// uploaded to the `vko` folder of concitor.org (see src/basePath.ts).
const nextConfig: NextConfig = {
  output: "export",
  // Every page, asset and <Link> is prefixed with /vko.
  basePath: BASE_PATH,
  // Emit /browse/index.html etc. so Apache serves clean URLs without rewrites.
  trailingSlash: true,
  // No Node.js image optimizer on static hosting.
  images: { unoptimized: true },
};

export default nextConfig;
