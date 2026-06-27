import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project (a stray lockfile elsewhere on the
  // machine was confusing Turbopack's root inference).
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
