import type { NextConfig } from "next";

// uploaded pictures; without the setting, no outside pictures are allowed
const storage = process.env.SUPABASE_URL?.replace(/\/+$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // a 4 MB picture and the rest of its form; the picture limit is in lib/images
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    remotePatterns: storage
      ? [new URL(`${storage}/storage/v1/object/public/product-images/**`)]
      : [],
  },
  cacheComponents: true,
  // see the note at the top of the file
  cacheHandlers: { default: require.resolve("./cache-handler.cjs") },
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
