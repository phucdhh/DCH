import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bản build "standalone" để triển khai nhẹ trên LXC
  output: "standalone",
  reactStrictMode: true,
  // standalone cần kèm engine của Prisma khi trace
  outputFileTracingIncludes: {
    "/api/**": [
      "./node_modules/.prisma/client/**/*",
      "./node_modules/sharp/**/*",
      "./node_modules/@img/**/*",
    ],
  },
};

export default nextConfig;
