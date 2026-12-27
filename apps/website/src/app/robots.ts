import type { MetadataRoute } from "next";
import { env } from "@/env";

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/" },
  sitemap: `${env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
});

export default robots;
