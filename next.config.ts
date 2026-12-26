import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Web filmu Vše je možné: hotové HTML v public/vsejemozne
  async rewrites() {
    return [{ source: "/vsejemozne", destination: "/vsejemozne/index.html" }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "leapparkour.cz",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },
};

export default nextConfig;
