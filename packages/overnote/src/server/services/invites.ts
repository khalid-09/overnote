import { and, asc, eq, gt } from "drizzle-orm";
import { Context, DateTime, Effect, Layer } from "effect";
import {
  InviteId,
  type AcceptInvite,
  type CreatedInvite,
  type CreateInvite,
  type Invite,
  type InvitePreview,
} from "../../domain/invite";
import {
  EmailTaken,
  InviteNotFound,
  LinkNotFound,
} from "../../domain/people-errors";
import type { UserId } from "../../domain/person";
import { Database } from "../db/database";
import { insertUser } from "../db/insert-user";
import { invites, users } from "../db/schema";
import { LinkTokens } from "./link-tokens";

const LIFETIME = { days: 7 };

const toInvite = (row: typeof invites.$inferSelect): Invite => ({
  id: InviteId.make(row.id),
  name: row.name,
  role: row.role,
  expiresAt: DateTime.fromDateUnsafe(row.expiresAt),
});

export class Invites extends Context.Service<
  Invites,
  {
    /** Invites nobody has used yet, including expired ones. */
    readonly list: Effect.Effect<ReadonlyArray<Invite>>;
    create(
      invitedBy: UserId,
      input: CreateInvite,
    ): Effect.Effect<CreatedInvite>;
    remove(id: InviteId): Effect.Effect<void, InviteNotFound>;
    preview(token: string): Effect.Effect<InvitePreview, LinkNotFound>;
    /** Uses up the invite and creates the account, or does neither. */
    accept(input: AcceptInvite): Effect.Effect<void, LinkNotFound | EmailTaken>;
  }
>()("overnote/server/services/Invites") {
  static readonly layer = Layer.effect(
    Invites,
    Effect.gen(function* () {
      const database = yield* Database;
      const tokens = yield* LinkTokens;

      const list = Effect.gen(function* () {
        const db = yield* database.client;
        const rows = yield* db
          .select()
          .from(invites)
          .orderBy(asc(invites.createdAt))
          .pipe(Effect.orDie);

        return rows.map(toInvite);
      }).pipe(Effect.withSpan("Invites.list"));

      const create = Effect.fn("Invites.create")(function* (
        invitedBy: UserId,
        input: CreateInvite,
      ) {
        const db = yield* database.client;
        const { token, hash } = yield* tokens.create;
        const now = yield* DateTime.now;

        const row = yield* db
          .insert(invites)
          .values({
            ...input,
            invitedBy,
            tokenHash: hash,
            expiresAt: DateTime.toDate(DateTime.add(now, LIFETIME)),
          })
          .returning()
          .pipe(
            Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])),
            Effect.orDie,
          );

        return { ...toInvite(row), token };
      });

      const remove = Effect.fn("Invites.remove")(function* (id: InviteId) {
        const db = yield* database.client;

        const [row] = yield* db
          .delete(invites)
          .where(eq(invites.id, id))
          .returning({ id: invites.id })
          .pipe(Effect.orDie);

        if (!row) yield* new InviteNotFound();
      });

      const isUsable = Effect.fnUntraced(function* (token: string) {
        const hash = yield* tokens.hash(token);
        const now = yield* DateTime.nowAsDate;
        return and(eq(invites.tokenHash, hash), gt(invites.expiresAt, now));
      });

      const preview = Effect.fn("Invites.preview")(function* (token: string) {
        const db = yield* database.client;
        const [row] = yield* db
          .select({
            name: invites.name,
            role: invites.role,
            invitedBy: users.name,
          })
          .from(invites)
          .innerJoin(users, eq(users.id, invites.invitedBy))
          .where(yield* isUsable(token))
          .pipe(Effect.orDie);

        if (!row) return yield* new LinkNotFound();
        return row;
      });

      const accept = Effect.fn("Invites.accept")(
        function* ({ token, ...account }: AcceptInvite) {
          const db = yield* database.client;
          const usable = yield* isUsable(token);

          yield* db.transaction(
            Effect.fnUntraced(function* (tx) {
              // Deleting first lets only one of several people joining at once
              // through.
              const { role } = yield* tx
                .delete(invites)
                .where(usable)
                .returning({ role: invites.role })
                .pipe(Effect.flatMap((rows) => Effect.fromNullishOr(rows[0])));

              yield* insertUser(tx, account, role);
            }),
          );
        },
        Effect.catchTags({
          NoSuchElementError: () => new LinkNotFound(),
          EffectDrizzleQueryError: Effect.die,
          SqlError: Effect.die,
        }),
      );

      return Invites.of({ list, create, remove, preview, accept });
    }),
  );
}
