import { Schema } from "effect";

/** The secret part of a link. */
export const LinkToken = Schema.String.check(Schema.isBetweenLength(1, 200));

export type LinkToken = typeof LinkToken.Type;
