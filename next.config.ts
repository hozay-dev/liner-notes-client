import type { NextConfig } from "next";

// the browser only ever talks to this site, /api gets passed along to the express server
// that way the session cookie belongs to this site and safari doesnt block it
const HTTP_SERVER = process.env.HTTP_SERVER || "http://localhost:4000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: HTTP_SERVER + "/api/:path*",
      },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.mzstatic.com" }],
  },
};

export default nextConfig;
