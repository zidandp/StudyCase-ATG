import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    const internalOrigin =
      process.env.INTERNAL_API_ORIGIN?.replace(/\/+$/, '') ||
      'http://127.0.0.1:8000';

    return [
      {
        source: '/api/:path*',
        destination: `${internalOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
