import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Luxor SDK talks to the cloud over Node sockets; keep it out of the bundler.
  serverExternalPackages: ["@luxorai/sandbox"],
};

export default nextConfig;
