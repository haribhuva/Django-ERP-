import type { NextConfig } from "next";

const rawBackendUrl =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";
const backendUrl = rawBackendUrl.replace(/\/$/, "");

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  allowedDevOrigins: ['10.57.24.105', 'localhost:3000', '127.0.0.1:3000'],
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${backendUrl}/api/:path*`,
        },
        {
          source: "/upload/:path*",
          destination: `${backendUrl}/upload/:path*`,
        },
      ],
      afterFiles: [
        {
          source: "/common/:path*",
          destination: `${backendUrl}/common/:path*`,
        },
        {
          source: "/health/",
          destination: `${backendUrl}/health/`,
        },
      ],
    };
  },
};

export default nextConfig;


