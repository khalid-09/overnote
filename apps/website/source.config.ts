import { remarkNpm } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkNpm],
    rehypeCodeOptions: { theme: "github-dark-default", icon: false },
  },
});
