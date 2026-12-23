import { assert, layer } from "@effect/vitest";
import { eq } from "drizzle-orm";
import { Effect } from "effect";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { Database } from "../src/server/db/database";
import { comments, reviewers, users } from "../src/server/db/schema";

const DatabaseLive = Database.layer(
  postgresAdapter({ url: process.env["DATABASE_URL"] ?? "" }),
);

const anchor = { selector: "h1", text: "Title", x: 0.5, y: 0.5 };

const newComment = () => ({
  path: `/test/${crypto.randomUUID()}`,
  body: "Note",
  anchor,
});

// Each row is deleted when the test's scope closes, so runs leave none behind.
const createUser = Effect.gen(function* () {
  const db = yield* (yield* Database).client;
  const id = crypto.randomUUID();

  return yield* Effect.acquireRelease(
    db
      .insert(users)
      .values({ id, name: "Jon", email: `${id}@example.com` })
      .pipe(Effect.as(id)),
    () => db.delete(users).where(eq(users.id, id)).pipe(Effect.orDie),
  );
});

const createReviewer = Effect.gen(function* () {
  const db = yield* (yield* Database).client;
  const id = crypto.randomUUID();

  return yield* Effect.acquireRelease(
    db.insert(reviewers).values({ id, name: "Maya" }).pipe(Effect.as(id)),
    () => db.delete(reviewers).where(eq(reviewers.id, id)).pipe(Effect.orDie),
  );
});

layer(DatabaseLive)("Database schema", (it) => {
  it.effect("refuses a comment with two authors", () =>
    Effect.gen(function* () {
      const db = yield* (yield* Database).client;
      const userId = yield* createUser;
      const reviewerId = yield* createReviewer;

      const error = yield* db
        .insert(comments)
        .values({ ...newComment(), userId, reviewerId })
        .pipe(Effect.flip);

      assert.include(String(error.cause), "comments_one_author_check");
    }),
  );

  it.effect("keeps a comment when its author is deleted", () =>
    Effect.gen(function* () {
      const db = yield* (yield* Database).client;
      const reviewerId = yield* createReviewer;
      const comment = { id: crypto.randomUUID(), ...newComment() };

      yield* Effect.acquireRelease(
        db.insert(comments).values({ ...comment, reviewerId }),
        () =>
          db
            .delete(comments)
            .where(eq(comments.id, comment.id))
            .pipe(Effect.orDie),
      );
      yield* db.delete(reviewers).where(eq(reviewers.id, reviewerId));

      const [kept] = yield* db
        .select()
        .from(comments)
        .where(eq(comments.id, comment.id));

      assert.strictEqual(kept?.body, "Note");
      assert.isNull(kept?.reviewerId);
    }),
  );
});
