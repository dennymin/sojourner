import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Set to "/sojourner" when building for GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default nextConfig;
