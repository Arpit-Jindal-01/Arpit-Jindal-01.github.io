import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // a fully static site (out/), hosted on GitHub Pages
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
