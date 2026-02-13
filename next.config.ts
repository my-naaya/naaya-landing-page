import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // output: "export", // Removed for SSR/Dynamic mode
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
