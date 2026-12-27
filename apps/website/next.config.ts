import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
// Fails the build or dev server early on an invalid variable.
// oxlint-disable-next-line import/no-unassigned-import
import "./src/env";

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
