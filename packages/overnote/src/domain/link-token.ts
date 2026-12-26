import { Schema } from "effect";

export const LinkToken = Schema.String.check(Schema.isBetweenLength(1, 200));

export type LinkToken = typeof LinkToken.Type;
