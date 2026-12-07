import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Windows Node 24 loopback IPC can hit EACCES 127.0.0.1; keep standard childProcesses on Linux/Vercel
  ...(process.platform === "win32"
    ? {
        experimental: {
          turbopackPluginRuntimeStrategy: "forceWorkerThreads",
        },
      }
    : {}),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
