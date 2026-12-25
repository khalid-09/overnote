import { Effect, Redacted } from "effect";
import { HttpEffect, HttpServerResponse } from "effect/http";
import { HttpApiBuilder, HttpApiSecurity } from "effect/http-api";

const cookie = HttpApiSecurity.apiKey({
  in: "cookie",
  key: "overnote.reviewer",
});

const options = {
  httpOnly: true,
  sameSite: "lax",
  path: "/api/overnote",
  // Browsers drop secure cookies on a plain http dev server.
  secure: process.env["NODE_ENV"] === "production",
} as const;

/** The link token this browser remembers, or an empty string. */
export const readReviewerCookie = HttpApiBuilder.securityDecode(cookie).pipe(
  Effect.map(Redacted.value),
);

export const setReviewerCookie = (token: string) =>
  HttpApiBuilder.securitySetCookie(cookie, token, {
    ...options,
    maxAge: "365 days",
  });

export const clearReviewerCookie = HttpEffect.appendPreResponseHandler(
  (_request, response) =>
    HttpServerResponse.expireCookie(response, cookie.key, options).pipe(
      Effect.orDie,
    ),
);
