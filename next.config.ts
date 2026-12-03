import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "*.trycloudflare.com",
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "192.168.1.7",
  ],
  images: {
    unoptimized: process.env.NODE_ENV === "development",
  },
};

export default nextConfig;
