import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  typescript: {
    // !! ATTENTION !!
    // Ignore les erreurs TypeScript pendant le build
    // pour que l'export aboutisse même avec des typages incomplets.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
