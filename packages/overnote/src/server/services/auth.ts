import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { isAPIError } from "better-auth/api";
import { betterAuth } from "better-auth/minimal";
import { eq } from "drizzle-orm";
import type { PgRemoteDatabase } from "drizzle-orm/pg-proxy";
import { Context, Effect, Layer, Option } from "effect";
import {
  Cookies,
  HttpEffect,
  type HttpServerRequest,
  HttpServerResponse,
} from "effect/http";
import { MAX_PASSWORD, MIN_PASSWORD } from "../../domain/limits";
import { Role, UserId, type User } from "../../domain/person";
import { SecretMissing } from "../auth-errors";
import { Database } from "../db/database";
import { makePromiseClient } from "../db/promise-client";
import {
  accounts,
  rateLimits,
  sessions,
  users,
  verifications,
} from "../db/schema";

const MIN_SECRET_LENGTH = 32;

// Trusts only the address the request came to, so every preview deployment
// works without listing its URL.
const ownOrigin = (request?: Request): string[] => {
  const origin = request?.headers.get("origin");
  const host =
    request?.headers.get("x-forwarded-host") ?? request?.headers.get("host");

  if (!origin || !URL.canParse(origin)) return [];
  return new URL(origin).host === host ? [origin] : [];
};

const makeBetterAuth = (db: PgRemoteDatabase, secret: string) =>
  betterAuth({
    // Without these two it reads BETTER_AUTH_URL and BETTER_AUTH_SECRET, which
    // may belong to the app Overnote is installed in.
    baseURL: "https://overnote.invalid",
    secret,
    basePath: "/api/overnote/auth",
    trustedOrigins: ownOrigin,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: users,
        session: sessions,
        account: accounts,
        verification: verifications,
        rateLimit: rateLimits,
      },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD,
      maxPasswordLength: MAX_PASSWORD,
    },
    rateLimit: {
      // In memory, every server would count tries on its own.
      storage: "database",
      customRules: { "/get-session": false },
    },
    user: {
      additionalFields: {
        role: {
          type: [...Role.literals],
          input: false,
          defaultValue: "member",
        },
        disabledAt: { type: "date", input: false, required: false },
      },
    },
    databaseHooks: {
      session: {
        create: {
          // Better Auth doesn't know about removed people.
          before: async ({ userId }) => {
            const [user] = await db
              .select({ disabledAt: users.disabledAt })
              .from(users)
              .where(eq(users.id, userId));
            return user?.disabledAt === null;
          },
        },
      },
    },
    advanced: {
      cookiePrefix: "overnote",
      // Off by default when NODE_ENV is "test", which would hide a broken check.
      disableOriginCheck: false,
      // Browsers drop secure cookies on a plain http dev server.
      useSecureCookies: process.env["NODE_ENV"] === "production",
      database: { generateId: "uuid" },
    },
    telemetry: { enabled: false },
  });

export class Auth extends Context.Service<
  Auth,
  {
    readonly handler: (request: Request) => Promise<Response>;
    /** Who is logged in. Coming back starts the login's 7 days again. */
    currentUser(
      headers: Headers,
    ): Effect.Effect<
      Option.Option<User>,
      never,
      HttpServerRequest.HttpServerRequest
    >;
  }
>()("overnote/server/services/Auth") {
  static readonly layer = (secret: string) =>
    Layer.effect(
      Auth,
      Effect.gen(function* () {
        if (!secret || secret.length < MIN_SECRET_LENGTH) {
          return yield* new SecretMissing();
        }
        const database = yield* Database;
        const { api, handler } = makeBetterAuth(
          makePromiseClient(database),
          secret,
        );

        const currentUser = Effect.fn("Auth.currentUser")(function* (
          headers: Headers,
        ) {
          const { headers: sent, response: session } = yield* Effect.tryPromise(
            {
              try: () => api.getSession({ headers, returnHeaders: true }),
              catch: (error) => error,
            },
          ).pipe(
            // The login ended between being found and being extended.
            Effect.catchIf(
              (error) => isAPIError(error) && error.statusCode === 401,
              () => Effect.succeed({ headers: new Headers(), response: null }),
            ),
            Effect.orDie,
          );
          if (!session || session.user.disabledAt) return Option.none();

          const cookies = Cookies.fromSetCookie(sent.getSetCookie());
          yield* HttpEffect.appendPreResponseHandler((_request, response) =>
            Effect.succeed(HttpServerResponse.mergeCookies(response, cookies)),
          );

          const { id, name, email, role } = session.user;
          return Option.some({ id: UserId.make(id), name, email, role });
        });

        return Auth.of({ handler, currentUser });
      }),
    ).pipe(Layer.orDie);
}
