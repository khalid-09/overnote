import { llms, loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { env } from "@/env";

const TEXT = new Set(["Callout", "CodeBlockTabs", "Steps"]);

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    postprocess: {
      includeProcessedMarkdown: {
        // The demos repeat what the text says, so agents can skip them.
        filterElement: (node) => {
          if (node.type === "mdxJsxTextElement") return "children-only";
          if (node.type !== "mdxJsxFlowElement") return true;
          // One package manager is enough for a reader that knows them all.
          if (node.name === "CodeBlockTab") {
            return node.attributes.some(({ value }) => value === "npm")
              ? "children-only"
              : false;
          }
          return TEXT.has(node.name ?? "") ? "children-only" : false;
        },
      },
    },
  },
});

export const source = loader(docs.toFumadocsSource(), { baseUrl: "/docs" });

/** Every page as Markdown, for people and agents that read it as text. */
export const markdown = llms(source, {
  renderUrl: ({ url }) => `${env.NEXT_PUBLIC_SITE_URL}${url}`,
  renderPage: async ({ data, url }) =>
    `# ${data.title} (${url})\n\n${data.description}\n\n${await data.getText("processed")}`,
});
