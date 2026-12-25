import { and, asc, eq, isNull, sql } from "drizzle-orm";
import type { PgUpdateSetSource } from "drizzle-orm/pg-core";
import { Context, DateTime, Effect, Layer, Schema } from "effect";
import { LinkNotFound, ReviewerNotFound } from "../../domain/people-errors";
import {
  ReviewerId,
  type Reviewer,
  type ReviewerIdentity,
  type ReviewerInput,
} from "../../domain/reviewer";
import { Database } from "../db/database";
import { reviewers } from "../db/schema";
import { LinkTokens } from "./link-tokens";

const decodeId = Schema.decodeUnknownOption(ReviewerId);

export class Reviewers extends Context.Service<
  Reviewers,
  {
    /** Everyone with a link, including links that are turned off. */
    readonly list: Effect.Effect<ReadonlyArray<Reviewer>>;
    create(input: ReviewerInput): Effect.Effect<Reviewer>;
    rename(
      id: ReviewerId,
      input: ReviewerInput,
    ): Effect.Effect<Reviewer, ReviewerNotFound>;
    /** Ends the old link. Also turns a turned-off reviewer back on. */
    renewLink(id: ReviewerId): Effect.Effect<Reviewer, ReviewerNotFound>;
    turnOff(id: ReviewerId): Effect.Effect<Reviewer, ReviewerNotFound>;
    /** Finds who a link belongs to. */
    find(token: string): Effect.Effect<ReviewerIdentity, LinkNotFound>;
    /** Records that a reviewer was here. */
    recordVisit(id: ReviewerId): Effect.Effect<void>;
    /** Finds who a link belongs to, and records their visit. */
    visit(token: string): Effect.Effect<ReviewerIdentity, LinkNotFound>;
  }
>()("overnote/server/services/Reviewers") {
  static readonly layer = Layer.effect(
    Reviewers,
    Effect.gen(function* () {
      const database = yield* Database;
      const tokens = yield* LinkTokens;

      const toReviewer = Effect.fnUntraced(function* (
        row: typeof reviewers.$inferSelect,
      ) {
        const token = yield* tokens.reviewer(row.id, row.linkVersion);
        const reviewer: Reviewer = {
          id: ReviewerId.make(row.id),
          name: row.name,
          token: row.disabledAt ? null : token,
          lastSeenAt: row.lastSeenAt
            ? DateTime.fromDateUnsafe(row.lastSeenAt)
            : null,
        };
        return reviewer;
      });

      const list = Effect.gen(function* () {
        const db = yield* database.client;
        const rows = yield* db
          .select()
          .from(reviewers)
          .orderBy(asc(reviewers.createdAt))
          .pipe(Effect.orDie);

        return yield* Effect.forEach(rows, toReviewer);
      }).pipe(Effect.withSpan("Reviewers.list"));

      const create = Effect.fn("Reviewers.create")(function* (
        input: ReviewerInput,
      ) {
        const db = yield* database.client;

        const row = yield* db
          .insert(reviewers)
          .values(input)
          .returning()
          .pipe(
            Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
            Effect.orDie,
          );

        return yield* toReviewer(row);
      });

      const change = Effect.fnUntraced(function* (
        id: ReviewerId,
        values: PgUpdateSetSource<typeof reviewers>,
      ) {
        const db = yield* database.client;

        const [row] = yield* db
          .update(reviewers)
          .set(values)
          .where(eq(reviewers.id, id))
          .returning()
          .pipe(Effect.orDie);

        if (!row) return yield* new ReviewerNotFound();
        return yield* toReviewer(row);
      });

      const rename = Effect.fn("Reviewers.rename")(
        (id: ReviewerId, input: ReviewerInput) => change(id, input),
      );

      const renewLink = Effect.fn("Reviewers.renewLink")((id: ReviewerId) =>
        change(id, {
          linkVersion: sql`${reviewers.linkVersion} + 1`,
          disabledAt: null,
        }),
      );

      const turnOff = Effect.fn("Reviewers.turnOff")(function* (
        id: ReviewerId,
      ) {
        return yield* change(id, { disabledAt: yield* DateTime.nowAsDate });
      });

      const find = Effect.fn("Reviewers.find")(
        function* (token: string) {
          const id = yield* Effect.fromOption(decodeId(token.split(".")[0]));
          const db = yield* database.client;

          const row = yield* db
            .select()
            .from(reviewers)
            .where(and(eq(reviewers.id, id), isNull(reviewers.disabledAt)))
            .pipe(
              Effect.orDie,
              Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
            );

          const current = yield* tokens.reviewer(row.id, row.linkVersion);
          if (!tokens.isSame(token, current)) return yield* new LinkNotFound();

          return { id, name: row.name };
        },
        Effect.catchTag("NoSuchElementError", () => new LinkNotFound()),
      );

      const recordVisit = Effect.fn("Reviewers.recordVisit")(function* (
        id: ReviewerId,
      ) {
        const db = yield* database.client;

        yield* db
          .update(reviewers)
          .set({ lastSeenAt: yield* DateTime.nowAsDate })
          .where(eq(reviewers.id, id))
          .pipe(Effect.orDie);
      });

      const visit = Effect.fn("Reviewers.visit")((token: string) =>
        find(token).pipe(Effect.tap(({ id }) => recordVisit(id))),
      );

      return Reviewers.of({
        list,
        create,
        rename,
        renewLink,
        turnOff,
        find,
        recordVisit,
        visit,
      });
    }),
  );
}
