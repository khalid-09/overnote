import { eq } from "drizzle-orm";
import { Author } from "../../domain/author";
import type { comments, replies } from "./schema";

/** The columns that say who wrote a comment or a reply. */
export const authorColumns = (author: Author) =>
  Author.match(author, {
    User: ({ id }) => ({ userId: id }),
    Reviewer: ({ id }) => ({ reviewerId: id }),
  });

export const writtenBy = (
  table: typeof comments | typeof replies,
  author: Author,
) =>
  Author.match(author, {
    User: ({ id }) => eq(table.userId, id),
    Reviewer: ({ id }) => eq(table.reviewerId, id),
  });
