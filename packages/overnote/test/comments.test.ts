import { assert, layer } from "@effect/vitest";
import { eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import { HttpServer } from "effect/http";
import { HttpApiTest } from "effect/http-api";
import { OvernoteApi } from "../src/api/api";
import { CurrentAuthor, SignedIn } from "../src/api/signed-in";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { Author } from "../src/domain/author";
import { CommentId } from "../src/domain/comment";
import { CommentNotFound } from "../src/domain/comment-errors";
import { ReviewerId } from "../src/domain/reviewer";
import { Database } from "../src/server/db/database";
import { reviewers } from "../src/server/db/schema";
import { AdminOnlyLive } from "../src/server/handlers/admin-only";
import { CommentsHandlers } from "../src/server/handlers/comments";
import { Auth } from "../src/server/services/auth";
import { Comments } from "../src/server/services/comments";

// Every request comes from one reviewer. Who may do what is in people.test.ts.
const SignedInTest = Layer.effect(
  SignedIn,
  Effect.gen(function* () {
    const db = yield* (yield* Database).client;
    const id = ReviewerId.make(crypto.randomUUID());
    const author = Author.cases.Reviewer.make({ id, name: "Maya" });

    yield* Effect.acquireRelease(
      db.insert(reviewers).values({ id, name: author.name }),
      () => db.delete(reviewers).where(eq(reviewers.id, id)).pipe(Effect.orDie),
    );

    return SignedIn.of(Effect.provideService(CurrentAuthor, author));
  }),
);

const HandlersLayer = Layer.merge(CommentsHandlers, AdminOnlyLive).pipe(
  Layer.provideMerge(SignedInTest),
  Layer.provide([
    Comments.layer,
    Auth.layer("a-secret-only-the-tests-ever-use"),
  ]),
  Layer.provide(
    Database.layer(postgresAdapter({ url: process.env["DATABASE_URL"] ?? "" })),
  ),
);

const makeClient = HttpApiTest.groups(OvernoteApi, ["comments"]);

const anchor = { selector: "h1", text: "Title", x: 0.5, y: 0.5 };

// A fresh path per test keeps the rows of other runs out of the results.
const uniquePath = () => `/test/${crypto.randomUUID()}`;

// Deletes the comment when the test's scope closes, so runs leave no rows behind.
const createComment = (body: string, path = uniquePath()) =>
  Effect.gen(function* () {
    const client = yield* makeClient;

    return yield* Effect.acquireRelease(
      client.comments.create({ payload: { path, body, anchor } }),
      (comment) =>
        client.comments
          .remove({ params: { id: comment.id } })
          .pipe(Effect.ignore),
    );
  });

layer(Layer.mergeAll(HandlersLayer, HttpServer.layerServices))(
  "CommentsApi",
  (it) => {
    it.effect("creates a comment and lists it back", () =>
      Effect.gen(function* () {
        const client = yield* makeClient;
        const path = uniquePath();

        const created = yield* createComment("First note", path);

        assert.strictEqual(created.path, path);
        assert.strictEqual(created.body, "First note");
        assert.deepStrictEqual(created.anchor, anchor);
        assert.strictEqual(created.author?.name, "Maya");
        assert.isNull(created.editedAt);

        const listed = yield* client.comments.list({ query: { path } });

        assert.deepStrictEqual(listed, [created]);
      }),
    );

    it.effect(
      "lists only the comments of the requested path, oldest first",
      () =>
        Effect.gen(function* () {
          const client = yield* makeClient;
          const path = uniquePath();

          const first = yield* createComment("One", path);
          const second = yield* createComment("Two", path);
          yield* createComment("Elsewhere");

          const listed = yield* client.comments.list({ query: { path } });

          assert.deepStrictEqual(
            listed.map((comment) => comment.id),
            [first.id, second.id],
          );
        }),
    );

    it.effect("updates the body and marks the comment as edited", () =>
      Effect.gen(function* () {
        const client = yield* makeClient;
        const created = yield* createComment("Before");

        const updated = yield* client.comments.update({
          params: { id: created.id },
          payload: { body: "After" },
        });

        assert.strictEqual(updated.id, created.id);
        assert.strictEqual(updated.body, "After");
        assert.isNotNull(updated.editedAt);

        const listed = yield* client.comments.list({
          query: { path: created.path },
        });

        assert.deepStrictEqual(listed, [updated]);
      }),
    );

    it.effect("deletes a comment", () =>
      Effect.gen(function* () {
        const client = yield* makeClient;
        const created = yield* createComment("Gone soon");

        yield* client.comments.remove({ params: { id: created.id } });

        const listed = yield* client.comments.list({
          query: { path: created.path },
        });

        assert.deepStrictEqual(listed, []);
      }),
    );

    it.effect("answers CommentNotFound for an id that doesn't exist", () =>
      Effect.gen(function* () {
        const client = yield* makeClient;
        const id = CommentId.make(crypto.randomUUID());

        const updateError = yield* client.comments
          .update({ params: { id }, payload: { body: "Nope" } })
          .pipe(Effect.flip);
        const removeError = yield* client.comments
          .remove({ params: { id } })
          .pipe(Effect.flip);

        assert.instanceOf(updateError, CommentNotFound);
        assert.instanceOf(removeError, CommentNotFound);
      }),
    );
  },
);
