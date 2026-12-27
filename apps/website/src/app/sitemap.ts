import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { source } from "@/lib/source";

const sitemap = (): MetadataRoute.Sitemap => [
  { url: SITE_URL },
  ...source.getPages().map(({ url }) => ({ url: `${SITE_URL}${url}` })),
];

export default sitemap;
