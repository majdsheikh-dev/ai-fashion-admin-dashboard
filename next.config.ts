import type { NextConfig } from "next";
import { parseServerEnvironment } from "./src/config/environment.ts";

// Validate even at production startup when serving a previously built page.
const environment = parseServerEnvironment(process.env, process.env.NODE_ENV);

const nextConfig: NextConfig = {
  // A streamed notFound() can send 200. Only discover mock detail pages when enabled.
  ...(process.env.NODE_ENV === "development"
    ? {
        pageExtensions: [
          ...(environment.DASHBOARD_DATA_MODE === "mock" ? ["mock.tsx"] : []),
          "dev.tsx",
          "tsx",
          "ts",
          "jsx",
          "js",
        ],
      }
    : {}),
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
