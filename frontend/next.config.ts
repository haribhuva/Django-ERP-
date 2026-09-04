import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['10.57.24.105', 'localhost:3000', '127.0.0.1:3000'],
  async rewrites() {
    return [
      {
        source: "/login/",
        destination: "http://127.0.0.1:8000/login/",
      },
      {
        source: "/dashboard/:path*",
        destination: "http://127.0.0.1:8000/dashboard/:path*",
      },
      {
        source: "/inventory/:path*",
        destination: "http://127.0.0.1:8000/inventory/:path*",
      },
      {
        source: "/orders/:path*",
        destination: "http://127.0.0.1:8000/orders/:path*",
      },
      {
        source: "/sales/:path*",
        destination: "http://127.0.0.1:8000/sales/:path*",
      },
      {
        source: "/finance/:path*",
        destination: "http://127.0.0.1:8000/finance/:path*",
      },
      {
        source: "/hr/:path*",
        destination: "http://127.0.0.1:8000/hr/:path*",
      },
      {
        source: "/procurment/:path*",
        destination: "http://127.0.0.1:8000/procurment/:path*",
      },
      {
        source: "/report/:path*",
        destination: "http://127.0.0.1:8000/report/:path*",
      },
      {
        source: "/common/:path*",
        destination: "http://127.0.0.1:8000/common/:path*",
      },
    ];
  },
};

export default nextConfig;

