import { and, asc, eq, type SQL } from "drizzle-orm";
import { Array, Context, DateTime, Effect, Layer } from "effect";
import { type Author, isAdmin, isOnTeam } from "../../domain/author";
import {
  CommentId,
  type Comment,
  type CommentAuthor,
  type CreateComment,
  type Reply,
  type UpdateComment,
} from "../../domain/comment";
import { CommentNotFound } from "../../domain/comment-errors";
import { authorColumns, writtenBy } from "../db/authorship";
import { Database } from "../db/database";
import { comments, replies, reviewers, users } from "../db/schema";
import { toReply } from "./replies";

const toComment = (
  row: typeof comments.$inferSelect,
  author: CommentAuthor | null,
  answers: ReadonlyArray<Reply> = [],
): Comment => ({
  id: CommentId.make(row.id),
  path: row.path,
  body: row.body,
  anchor: row.anchor,
  author: author && { id: author.id, name: author.name },
  createdAt: DateTime.fromDateUnsafe(row.createdAt),
  editedAt: row.editedAt ? DateTime.fromDateUnsafe(row.editedAt) : null,
  resolvedAt: row.resolvedAt ? DateTime.fromDateUnsafe(row.resolvedAt) : null,
  replies: answers,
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
    /** Marks the author's own comment as done, or anyone's for the team. */
    resolve(
      author: Author,
      id: CommentId,
    ): Effect.Effect<Comment, CommentNotFound>;
    /** Open to the same people as resolving. */
    reopen(
      author: Author,
      id: CommentId,
    ): Effect.Effect<Comment, CommentNotFound>;
    /** Deletes the author's own comment, or anyone's for an admin. */
    remove(author: Author, id: CommentId): Effect.Effect<void, CommentNotFound>;
  }
>()("overnote/server/services/Comments") {
  static readonly layer = Layer.effect(
    Comments,
    Effect.gen(function* () {
      const database = yield* Database;

      /** Comments with their authors and replies, oldest first. */
      const find = Effect.fnUntraced(function* (where: SQL) {
        const db = yield* database.client;
        const authors = {
          user: { id: users.id, name: users.name },
          reviewer: { id: reviewers.id, name: reviewers.name },
        };

        const answers = yield* db
          .select({ reply: replies, ...authors })
          .from(replies)
          .innerJoin(comments, eq(comments.id, replies.commentId))
          .leftJoin(users, eq(users.id, replies.userId))
          .leftJoin(reviewers, eq(reviewers.id, replies.reviewerId))
          .where(where)
          .orderBy(asc(replies.createdAt))
          .pipe(Effect.orDie);
        const byComment = Array.groupBy(
          answers,
          ({ reply }) => reply.commentId,
        );

        const rows = yield* db
          .select({ comment: comments, ...authors })
          .from(comments)
          .leftJoin(users, eq(users.id, comments.userId))
          .leftJoin(reviewers, eq(reviewers.id, comments.reviewerId))
          .where(where)
          .orderBy(asc(comments.createdAt))
          .pipe(Effect.orDie);

        return rows.map(({ comment, user, reviewer }) =>
          toComment(
            comment,
            user ?? reviewer,
            byComment[comment.id]?.map((answer) =>
              toReply(answer.reply, answer.user ?? answer.reviewer),
            ),
          ),
        );
      });

      const findOne = Effect.fnUntraced(function* (id: CommentId) {
        const [comment] = yield* find(eq(comments.id, id));
        if (!comment) return yield* new CommentNotFound();
        return comment;
      });

      const list = Effect.fn("Comments.list")((path: string) =>
        find(eq(comments.path, path)),
      );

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

        return toComment(row, author);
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
          .where(and(eq(comments.id, id), writtenBy(comments, author)))
          .returning({ id: comments.id })
          .pipe(Effect.orDie);

        if (!row) return yield* new CommentNotFound();
        return yield* findOne(id);
      });

      const setResolvedAt = Effect.fnUntraced(function* (
        author: Author,
        id: CommentId,
        resolvedAt: Date | null,
      ) {
        const db = yield* database.client;
        const allowed = isOnTeam(author)
          ? undefined
          : writtenBy(comments, author);

        const [row] = yield* db
          .update(comments)
          .set({ resolvedAt })
          .where(and(eq(comments.id, id), allowed))
          .returning({ id: comments.id })
          .pipe(Effect.orDie);

        if (!row) return yield* new CommentNotFound();
        return yield* findOne(id);
      });

      const resolve = Effect.fn("Comments.resolve")(function* (
        author: Author,
        id: CommentId,
      ) {
        return yield* setResolvedAt(author, id, yield* DateTime.nowAsDate);
      });

      const reopen = Effect.fn("Comments.reopen")(
        (author: Author, id: CommentId) => setResolvedAt(author, id, null),
      );

      const remove = Effect.fn("Comments.remove")(function* (
        author: Author,
        id: CommentId,
      ) {
        const db = yield* database.client;
        const allowed = isAdmin(author)
          ? undefined
          : writtenBy(comments, author);

        const [row] = yield* db
          .delete(comments)
          .where(and(eq(comments.id, id), allowed))
          .returning({ id: comments.id })
          .pipe(Effect.orDie);

        if (!row) yield* new CommentNotFound();
      });

      return Comments.of({ list, create, update, resolve, reopen, remove });
    }),
  );
}
