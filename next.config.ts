import type { NextConfig } from "next";

// Old Wix paths -> new paths, so any saved links keep working.
const sectorSlugs = ["energy", "fintech", "robotics", "space-exploration"];
// Areas retired in November 2026
const retired = ["nanotechnology", "3d-printing"];

const nextConfig: NextConfig = {
  // The admin reads content and images from disk at request time.
  outputFileTracingIncludes: {
    "/admin/**": ["./content/**/*", "./public/images/**/*"],
    "/api/admin/**": ["./content/**/*", "./public/images/**/*"],
  },
  async redirects() {
    return [
      { source: "/about", destination: "/mission", permanent: true },
      { source: "/books", destination: "/mission#book", permanent: true },
      // Pages merged in the November 2026 redesign
      { source: "/book", destination: "/mission#book", permanent: true },
      { source: "/philosophy", destination: "/mission#philosophy", permanent: true },
      ...retired.flatMap((slug) => [
        { source: `/${slug}`, destination: "/areas", permanent: false },
        { source: `/areas/${slug}`, destination: "/areas", permanent: false },
      ]),
      ...sectorSlugs.map((slug) => ({
        source: `/${slug}`,
        destination: `/areas/${slug}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
