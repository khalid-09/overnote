import * as z from "zod/mini";
import { createEnv } from "@t3-oss/env-nextjs";

export const env = createEnv({
  server: {
    OVERNOTE_SECRET: z.string().check(z.minLength(32)),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  },
  runtimeEnv: {
    OVERNOTE_SECRET: process.env.OVERNOTE_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
  },
  emptyStringAsUndefined: true,
});
