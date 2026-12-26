import { Effect } from "effect";
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";
import { Author } from "../../../domain/author";
import type { AcceptInvite } from "../../../domain/invite";
import type { UsePasswordReset } from "../../../domain/password-reset";
import type { CreateFirstAdmin } from "../../../domain/setup";
import type { AccountResult, Login, LoginResult } from "../../types";
import { ApiClient } from "./api-client";
import { runtime } from "./runtime";

// Better Auth serves these two itself, so they aren't part of the typed API.
const postToAuth = (path: string, body: unknown) =>
  HttpClientRequest.post(`${location.origin}/api/overnote/auth${path}`).pipe(
    HttpClientRequest.bodyJsonUnsafe(body),
    HttpClient.execute,
  );

export const sessionApi = {
  current: () => {
    return runtime.runPromise(
      ApiClient.use((client) => client.session.current()).pipe(
        Effect.map(({ author }) => author),
      ),
    );
  },

  setupStatus: () => {
    return runtime.runPromise(ApiClient.use((client) => client.setup.status()));
  },

  /** Creates the first admin. Answers false when there's an account already. */
  createFirstAdmin: (input: CreateFirstAdmin) => {
    return runtime.runPromise(
      ApiClient.use((client) => client.setup.create({ payload: input })).pipe(
        Effect.as(true),
        Effect.catchTag("SetupClosed", () => Effect.succeed(false)),
      ),
    );
  },

  /** Who sent an invite, and what for. Answers `null` when it is dead. */
  previewInvite: (token: string) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.invites.preview({ payload: { token } }),
      ).pipe(Effect.catchTag("LinkNotFound", () => Effect.succeed(null))),
    );
  },

  acceptInvite: (input: AcceptInvite): Promise<AccountResult> => {
    return runtime.runPromise(
      ApiClient.use((client) => client.invites.accept({ payload: input })).pipe(
        Effect.as("done" as const),
        Effect.catchTags({
          EmailTaken: () => Effect.succeed("email-taken" as const),
          LinkNotFound: () => Effect.succeed("closed" as const),
        }),
      ),
    );
  },

  /** Whose password a reset link changes. Answers `null` when it is dead. */
  previewReset: (token: string) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.passwordResets.preview({ payload: { token } }),
      ).pipe(Effect.catchTag("LinkNotFound", () => Effect.succeed(null))),
    );
  },

  /** Answers false when the link is dead. */
  resetPassword: (input: UsePasswordReset) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.passwordResets.use({ payload: input }),
      ).pipe(
        Effect.as(true),
        Effect.catchTag("LinkNotFound", () => Effect.succeed(false)),
      ),
    );
  },

  /** Logs a reviewer in with their link. Answers `null` when it is dead. */
  openReviewLink: (token: string) => {
    return runtime.runPromise(
      ApiClient.use((client) =>
        client.reviewerSession.start({ payload: { token } }),
      ).pipe(
        Effect.map((reviewer) => Author.cases.Reviewer.make(reviewer)),
        Effect.catchTag("LinkNotFound", () => Effect.succeed(null)),
      ),
    );
  },

  logIn: (login: Login): Promise<LoginResult> => {
    return runtime.runPromise(
      postToAuth("/sign-in/email", login).pipe(
        Effect.flatMap(
          HttpClientResponse.matchStatus({
            // Better Auth answers 400 to an email it wouldn't accept.
            400: () => Effect.succeed("wrong" as const),
            401: () => Effect.succeed("wrong" as const),
            429: () => Effect.succeed("too-many" as const),
            orElse: (response) =>
              HttpClientResponse.filterStatusOk(response).pipe(
                Effect.as("done" as const),
              ),
          }),
        ),
      ),
    );
  },

  logOut: (author: Author) => {
    return runtime.runPromise(
      Author.match(author, {
        User: () =>
          postToAuth("/sign-out", {}).pipe(
            Effect.flatMap(HttpClientResponse.filterStatusOk),
            Effect.asVoid,
          ),
        Reviewer: () => ApiClient.use((client) => client.reviewerSession.end()),
      }),
    );
  },
};
