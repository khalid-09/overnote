import { Schema } from "effect";

export class DatabaseUrlMissing extends Schema.TaggedError<DatabaseUrlMissing>()(
  "DatabaseUrlMissing",
  {},
) {
  override get message(): string {
    return "Overnote needs a database URL. Set DATABASE_URL.";
  }
}
