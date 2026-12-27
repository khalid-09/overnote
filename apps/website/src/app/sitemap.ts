import type { MetadataRoute } from "next";
import { env } from "@/env";
import { source } from "@/lib/source";

const sitemap = (): MetadataRoute.Sitemap => [
  { url: env.NEXT_PUBLIC_SITE_URL },
  ...source
    .getPages()
    .map(({ url }) => ({ url: `${env.NEXT_PUBLIC_SITE_URL}${url}` })),
];

export default sitemap;
