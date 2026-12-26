import { Schema } from "effect";
import { Author } from "./author";

export const Session = Schema.Struct({
  author: Schema.NullOr(Author),
});

export type Session = typeof Session.Type;
