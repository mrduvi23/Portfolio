import type { NextConfig } from "next";

const immutableAssetCache = [
  {
    key: "Cache-Control",
    value: "public, max-age=31536000, immutable",
  },
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["lenis"],
  images: {
    formats: ["image/webp"],
    qualities: [75, 90, 95, 100],
  },
  async headers() {
    // File matcher, not the page routes. `:path*` also matches `/about` and
    // `/work/[slug]`, which must stay revalidatable HTML.
    const assetFile = ":file([^/]+\\.(?:mp4|MP4|webm|webp|pdf|svg))";
    return [
      { source: "/loader/:path*", headers: immutableAssetCache },
      // Videos, portrait, and the CV. The CV link already cache-busts with ?v=.
      { source: "/about/:path+", headers: immutableAssetCache },
      { source: `/work/${assetFile}`, headers: immutableAssetCache },
      { source: `/work/:path*/${assetFile}`, headers: immutableAssetCache },
    ];
  },
};

export default nextConfig;
