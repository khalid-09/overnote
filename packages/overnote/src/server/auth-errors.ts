import { Schema } from "effect";

export class SecretMissing extends Schema.TaggedError<SecretMissing>()(
  "SecretMissing",
  {},
) {
  override get message(): string {
    return "Overnote needs a secret of at least 32 characters. Set OVERNOTE_SECRET.";
  }
}
