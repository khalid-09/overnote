import { Effect, Schema } from "effect";

export class SecretMissing extends Schema.TaggedError<SecretMissing>()(
  "SecretMissing",
  {
    // A field and not a getter, because Next.js assigns it when logging.
    message: Schema.String.pipe(
      Schema.withConstructorDefault(
        Effect.succeed(
          "Overnote needs a secret of at least 32 characters. Set OVERNOTE_SECRET.",
        ),
      ),
    ),
  },
) {}
