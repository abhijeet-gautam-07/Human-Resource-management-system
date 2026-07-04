import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Type errors still fail the build (tsc runs). Lint is run separately (`npm run lint`)
  // so it doesn't block builds on style-only issues.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
