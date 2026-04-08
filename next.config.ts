import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep native Node.js DB drivers out of the browser bundle
  serverExternalPackages: ["pg", "mysql2", "mongodb"],
};

export default nextConfig;
