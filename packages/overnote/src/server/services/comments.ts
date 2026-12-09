import { asc, eq } from "drizzle-orm";
import { Context, DateTime, Effect, Layer } from "effect";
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

export class Comments extends Context.Service<
  Comments,
  {
    /** The comments on a page, oldest first. */
    list(path: string): Effect.Effect<ReadonlyArray<Comment>>;
    create(input: CreateComment): Effect.Effect<Comment>;
    update(
      id: CommentId,
      input: UpdateComment,
    ): Effect.Effect<Comment, CommentNotFound>;
    remove(id: CommentId): Effect.Effect<void, CommentNotFound>;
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
        input: CreateComment,
      ) {
        const db = yield* database.client;

        const row = yield* db
          .insert(comments)
          .values(input)
          .returning()
          .pipe(
            Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
            Effect.orDie,
          );

        return toComment(row);
      });

      const update = Effect.fn("Comments.update")(function* (
        id: CommentId,
        input: UpdateComment,
      ) {
        const db = yield* database.client;
        const editedAt = yield* DateTime.nowAsDate;

        const [row] = yield* db
          .update(comments)
          .set({ body: input.body, editedAt })
          .where(eq(comments.id, id))
          .returning()
          .pipe(Effect.orDie);

        if (!row) return yield* new CommentNotFound();
        return toComment(row);
      });

      const remove = Effect.fn("Comments.remove")(function* (id: CommentId) {
        const db = yield* database.client;

        const [row] = yield* db
          .delete(comments)
          .where(eq(comments.id, id))
          .returning({ id: comments.id })
          .pipe(Effect.orDie);

        if (!row) yield* new CommentNotFound();
      });

      return Comments.of({ list, create, update, remove });
    }),
  );
}
