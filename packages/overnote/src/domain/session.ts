import { Schema } from "effect";
import { Author } from "./author";

export const Session = Schema.Struct({
  /** Who this browser is logged in as. */
  author: Schema.NullOr(Author),
});

export type Session = typeof Session.Type;
