import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  rewrites: async () => [
    { source: "/docs.md", destination: "/llms.mdx/docs.md" },
    { source: "/docs/:path*.md", destination: "/llms.mdx/docs/:path*.md" },
  ],
};

const withMDX = createMDX();

export default withMDX(nextConfig);
