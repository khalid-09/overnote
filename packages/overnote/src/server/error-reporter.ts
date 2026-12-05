import { Context, Effect, ErrorReporter } from "effect";
import { HttpServerRequest } from "effect/http";

/** Logs server errors only. Client errors such as a 404 are never reported. */
export const ErrorReporterLive = ErrorReporter.layer([
  ErrorReporter.make(({ error, fiber }) => {
    const request = Context.getUnsafe(
      fiber.context,
      HttpServerRequest.HttpServerRequest,
    );
    Effect.runForkWith(fiber.context)(
      Effect.logError(
        `Overnote: ${request.method} ${request.url.split("?")[0]} failed`,
        error,
      ),
    );
  }),
]);
