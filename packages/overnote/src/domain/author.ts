import { Schema } from "effect";
import { Name, Role, UserId } from "./person";
import { ReviewerId } from "./reviewer";

/** Someone who can comment: a team member, or a reviewer with a link. */
export const Author = Schema.TaggedUnion({
  User: { id: UserId, name: Name, role: Role },
  Reviewer: { id: ReviewerId, name: Name },
});

export type Author = typeof Author.Type;

export const isOnTeam = (author: Author): boolean =>
  Author.match(author, { User: () => true, Reviewer: () => false });

export const isAdmin = (author: Author): boolean =>
  Author.match(author, {
    User: ({ role }) => role === "admin",
    Reviewer: () => false,
  });
