import { and, eq } from "drizzle-orm";
import { Context, DateTime, Effect, Layer } from "effect";
import { type Author, isAdmin } from "../../domain/author";
import {
  ReplyId,
  type CommentAuthor,
  type CreateReply,
  type Reply,
  type UpdateReply,
} from "../../domain/comment";
import { CommentNotFound, ReplyNotFound } from "../../domain/comment-errors";
import { authorColumns, writtenBy } from "../db/authorship";
import { Database } from "../db/database";
import { comments, replies } from "../db/schema";

export const toReply = (
  row: typeof replies.$inferSelect,
  author: CommentAuthor | null,
): Reply => ({
  id: ReplyId.make(row.id),
  body: row.body,
  author: author && { id: author.id, name: author.name },
  createdAt: DateTime.fromDateUnsafe(row.createdAt),
  editedAt: row.editedAt ? DateTime.fromDateUnsafe(row.editedAt) : null,
});

export class Replies extends Context.Service<
  Replies,
  {
    create(
      author: Author,
      input: CreateReply,
    ): Effect.Effect<Reply, CommentNotFound>;
    /** Changes the author's own reply. */
    update(
      author: Author,
      id: ReplyId,
      input: UpdateReply,
    ): Effect.Effect<Reply, ReplyNotFound>;
    /** Deletes the author's own reply, or anyone's for an admin. */
    remove(author: Author, id: ReplyId): Effect.Effect<void, ReplyNotFound>;
  }
>()("overnote/server/services/Replies") {
  static readonly layer = Layer.effect(
    Replies,
    Effect.gen(function* () {
      const database = yield* Database;

      const create = Effect.fn("Replies.create")(
        function* (author: Author, input: CreateReply) {
          const db = yield* database.client;

          const row = yield* db.transaction(
            Effect.fnUntraced(function* (tx) {
              // Locked, so it can't be deleted before the reply is saved.
              yield* tx
                .select({ id: comments.id })
                .from(comments)
                .where(eq(comments.id, input.commentId))
                .for("key share")
                .pipe(
                  Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
                  Effect.catchTag(
                    "NoSuchElementError",
                    () => new CommentNotFound(),
                  ),
                );

              const [saved] = yield* tx
                .insert(replies)
                .values({ ...input, ...authorColumns(author) })
                .returning();
              return yield* Effect.fromNullishOr(saved);
            }),
          );

          return toReply(row, author);
        },
        Effect.catchTags({
          NoSuchElementError: Effect.die,
          EffectDrizzleQueryError: Effect.die,
          SqlError: Effect.die,
        }),
      );

      const update = Effect.fn("Replies.update")(function* (
        author: Author,
        id: ReplyId,
        input: UpdateReply,
      ) {
        const db = yield* database.client;
        const editedAt = yield* DateTime.nowAsDate;

        const [row] = yield* db
          .update(replies)
          .set({ body: input.body, editedAt })
          .where(and(eq(replies.id, id), writtenBy(replies, author)))
          .returning()
          .pipe(Effect.orDie);

        if (!row) return yield* new ReplyNotFound();
        return toReply(row, author);
      });

      const remove = Effect.fn("Replies.remove")(function* (
        author: Author,
        id: ReplyId,
      ) {
        const db = yield* database.client;
        const allowed = isAdmin(author)
          ? undefined
          : writtenBy(replies, author);

        const [row] = yield* db
          .delete(replies)
          .where(and(eq(replies.id, id), allowed))
          .returning({ id: replies.id })
          .pipe(Effect.orDie);

        if (!row) yield* new ReplyNotFound();
      });

      return Replies.of({ create, update, remove });
    }),
  );
}
