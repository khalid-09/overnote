import { Context, Effect, Layer } from "effect";
import { Digest, Mac, SecureRandom } from "effect/crypto";
import { Base64Url } from "effect/encoding";

const TOKEN_BYTES = 32;

const encoder = new TextEncoder();

const CryptoLive = Layer.mergeAll(
  Digest.layerWebCrypto,
  Mac.layerWebCrypto,
).pipe(Layer.provideMerge(SecureRandom.layerWebCrypto));

export class LinkTokens extends Context.Service<
  LinkTokens,
  {
    /** A random token, and the hash to store in its place. */
    readonly create: Effect.Effect<{ token: string; hash: string }>;
    hash(token: string): Effect.Effect<string>;
    /** The setup link's token. It comes from the secret, so nothing is stored. */
    readonly setup: string;
    /**
     * A reviewer's link token. It is worked out from the row, so the link can be
     * copied again without being stored.
     */
    reviewer(id: string, linkVersion: number): Effect.Effect<string>;
    isSame(token: string, expected: string): boolean;
  }
>()("overnote/server/services/LinkTokens") {
  static readonly layer = (secret: string) =>
    Layer.effect(
      LinkTokens,
      Effect.gen(function* () {
        const digest = yield* Digest.Digest;
        const mac = yield* Mac.Mac;
        const random = yield* SecureRandom.SecureRandom;

        const hash = Effect.fn("LinkTokens.hash")((token: string) =>
          digest.digestHex(Digest.sha256, encoder.encode(token)),
        );

        const create = Effect.gen(function* () {
          const token = Base64Url.encode(
            yield* random.randomBytes(TOKEN_BYTES),
          );
          return { token, hash: yield* hash(token) };
        });

        const key = yield* Mac.key(Mac.hmacSha256, encoder.encode(secret));
        const sign = (text: string) =>
          mac
            .sign(key, encoder.encode(text))
            .pipe(Effect.map(Base64Url.encode), Effect.orDie);

        const setup = yield* sign("overnote:setup");

        const reviewer = Effect.fn("LinkTokens.reviewer")(
          (id: string, linkVersion: number) =>
            sign(`overnote:reviewer:${id}:${linkVersion}`).pipe(
              Effect.map((signature) => `${id}.${signature}`),
            ),
        );

        const isSame = (token: string, expected: string) =>
          Mac.timingSafeEqual(encoder.encode(token), encoder.encode(expected));

        return LinkTokens.of({ create, hash, setup, reviewer, isSame });
      }),
    ).pipe(Layer.provide(CryptoLive), Layer.orDie);
}
