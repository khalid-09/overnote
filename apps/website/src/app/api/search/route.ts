import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

export const revalidate = false;

// The whole index is one static file, and the browser searches it.
export const { staticGET: GET } = createFromSource(source, {
  language: "english",
});
