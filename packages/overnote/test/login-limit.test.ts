import { assert, layer } from "@effect/vitest";
import { like } from "drizzle-orm";
import { Effect } from "effect";
import { vi } from "vitest";
import { postgresAdapter } from "../src/core/postgres-adapter";
import { Database } from "../src/server/db/database";
import { rateLimits } from "../src/server/db/schema";
import { makeWebHandler } from "../src/server/handler";

// Better Auth only limits in production, and reads this as it loads.
vi.hoisted(() => vi.stubEnv("NODE_ENV", "production"));

const db = postgresAdapter({ url: process.env["DATABASE_URL"] ?? "" });
const handler = makeWebHandler({
  db,
  secret: "a-secret-only-the-tests-ever-use",
});

const HOST = "site.example";

const signIn = (ip: string) =>
  Effect.promise(() =>
    handler(
      new Request(`https://${HOST}/api/overnote/auth/sign-in/email`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          host: HOST,
          origin: `https://${HOST}`,
          "x-forwarded-for": ip,
        },
        body: JSON.stringify({
          email: "nobody@example.com",
          password: "not the right password",
        }),
      }),
    ),
  );

const randomIp = () =>
  `10.${[...crypto.getRandomValues(new Uint8Array(3))].join(".")}`;

layer(Database.layer(db))("Login limit", (it) => {
  it.effect("counts tries in the database, which every server shares", () =>
    Effect.gen(function* () {
      const client = yield* (yield* Database).client;
      const ip = randomIp();
      const forget = client
        .delete(rateLimits)
        .where(like(rateLimits.key, `${ip}|%`));
      yield* Effect.addFinalizer(() => Effect.orDie(forget));

      // At once, so tries can't slip past the count together.
      const tries = yield* Effect.all(
        Array.from({ length: 5 }, () => signIn(ip)),
        { concurrency: "unbounded" },
      );
      const blocked = tries.filter(({ status }) => status === 429);
      assert.lengthOf(blocked, 2);
      assert.strictEqual((yield* signIn(randomIp())).status, 401);

      yield* forget;
      assert.strictEqual((yield* signIn(ip)).status, 401);
    }),
  );
});
