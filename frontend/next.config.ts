import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // The browser talks to one origin. app/api/[...path]/route.ts forwards API calls to FastAPI,
  // reading API_URL when the server runs, so the same build works in every environment.
  // Advocate Consultation and Legal Opinion are no longer offered on the public site (Bar Council of India Rules 36 and 37).
  async redirects() {
    return ["/services/advocate-consultation", "/services/legal-opinion", "/individuals/consultation", "/individuals/legal-opinion"].map((source) => ({
      source,
      destination: "/individuals/legal-query",
      permanent: false,
    }));
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
