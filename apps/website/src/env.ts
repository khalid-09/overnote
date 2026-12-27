import * as z from "zod/mini";
import { createEnv } from "@t3-oss/env-nextjs";

const httpsUrl = z.url({ protocol: /^https$/ });

export const env = createEnv({
  client: {
    NEXT_PUBLIC_GITHUB_URL: httpsUrl,
    NEXT_PUBLIC_SITE_URL: httpsUrl.check(
      z.regex(/[^/]$/, "Leave out the last slash"),
    ),
  },
  runtimeEnv: {
    NEXT_PUBLIC_GITHUB_URL: process.env.NEXT_PUBLIC_GITHUB_URL,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },
  emptyStringAsUndefined: true,
});
