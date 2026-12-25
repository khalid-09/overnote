import { and, asc, eq } from "drizzle-orm";
import { Context, DateTime, Effect, Layer } from "effect";
import { Author, isAdmin } from "../../domain/author";
import {
  CommentId,
  type Comment,
  type CreateComment,
  type UpdateComment,
} from "../../domain/comment";
import { CommentNotFound } from "../../domain/comment-errors";
import { Database } from "../db/database";
import { comments } from "../db/schema";

const toComment = (row: typeof comments.$inferSelect): Comment => ({
  id: CommentId.make(row.id),
  path: row.path,
  body: row.body,
  anchor: row.anchor,
  createdAt: DateTime.fromDateUnsafe(row.createdAt),
  editedAt: row.editedAt ? DateTime.fromDateUnsafe(row.editedAt) : null,
});

const authorColumns = (author: Author) =>
  Author.match(author, {
    User: ({ id }) => ({ userId: id }),
    Reviewer: ({ id }) => ({ reviewerId: id }),
  });

const writtenBy = (author: Author) =>
  Author.match(author, {
    User: ({ id }) => eq(comments.userId, id),
    Reviewer: ({ id }) => eq(comments.reviewerId, id),
  });

export class Comments extends Context.Service<
  Comments,
  {
    /** The comments on a page, oldest first. */
    list(path: string): Effect.Effect<ReadonlyArray<Comment>>;
    create(author: Author, input: CreateComment): Effect.Effect<Comment>;
    /** Changes the author's own comment. */
    update(
      author: Author,
      id: CommentId,
      input: UpdateComment,
    ): Effect.Effect<Comment, CommentNotFound>;
    /** Deletes the author's own comment, or anyone's for an admin. */
    remove(author: Author, id: CommentId): Effect.Effect<void, CommentNotFound>;
  }
>()("overnote/server/services/Comments") {
  static readonly layer = Layer.effect(
    Comments,
    Effect.gen(function* () {
      const database = yield* Database;

      const list = Effect.fn("Comments.list")(function* (path: string) {
        const db = yield* database.client;

        const rows = yield* db
          .select()
          .from(comments)
          .where(eq(comments.path, path))
          .orderBy(asc(comments.createdAt))
          .pipe(Effect.orDie);

        return rows.map(toComment);
      });

      const create = Effect.fn("Comments.create")(function* (
        author: Author,
        input: CreateComment,
      ) {
        const db = yield* database.client;

        const row = yield* db
          .insert(comments)
          .values({ ...input, ...authorColumns(author) })
          .returning()
          .pipe(
            Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
            Effect.orDie,
          );

        return toComment(row);
      });

      const update = Effect.fn("Comments.update")(function* (
        author: Author,
        id: CommentId,
        input: UpdateComment,
      ) {
        const db = yield* database.client;
        const editedAt = yield* DateTime.nowAsDate;

        const [row] = yield* db
          .update(comments)
          .set({ body: input.body, editedAt })
          .where(and(eq(comments.id, id), writtenBy(author)))
          .returning()
          .pipe(Effect.orDie);

        if (!row) return yield* new CommentNotFound();
        return toComment(row);
      });

      const remove = Effect.fn("Comments.remove")(function* (
        author: Author,
        id: CommentId,
      ) {
        const db = yield* database.client;
        const allowed = isAdmin(author) ? undefined : writtenBy(author);

        const [row] = yield* db
          .delete(comments)
          .where(and(eq(comments.id, id), allowed))
          .returning({ id: comments.id })
          .pipe(Effect.orDie);

        if (!row) yield* new CommentNotFound();
      });

      return Comments.of({ list, create, update, remove });
    }),
  );
}
