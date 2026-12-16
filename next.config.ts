import type { NextConfig } from "next";

// Images come from Unsplash (demo products) and ImgBB (uploaded products)
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
    ],
  },
};

export default nextConfig;
