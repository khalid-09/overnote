import { Effect, Schema } from "effect";

export class DatabaseUrlMissing extends Schema.TaggedError<DatabaseUrlMissing>()(
  "DatabaseUrlMissing",
  {
    // A field and not a getter, because Next.js assigns it when logging.
    message: Schema.String.pipe(
      Schema.withConstructorDefault(
        Effect.succeed("Overnote needs a database URL. Set DATABASE_URL."),
      ),
    ),
  },
) {}
