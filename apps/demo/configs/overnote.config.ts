import { env } from "@/env";
import { createOvernote, postgresAdapter } from "overnote";

export const overnote = createOvernote({
  db: postgresAdapter({ url: env.DATABASE_URL }),
  secret: env.OVERNOTE_SECRET,
});
