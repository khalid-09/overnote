import type { WebHandler } from "../server/handler";

export type OvernoteOptions = {
  projectId: string;
  /** Defaults to on in development and Vercel previews, off everywhere else. */
  enabled?: boolean;
};

export type Overnote = {
  readonly projectId: string;
  readonly enabled: boolean;
  /** Serves the Overnote API. Answers 404 when Overnote is off. */
  readonly handler: WebHandler;
};

const isEnabledByDefault = (): boolean =>
  process.env["NODE_ENV"] === "development" ||
  process.env["VERCEL_ENV"] === "preview";

const notFound: WebHandler = async () => new Response(null, { status: 404 });

const lazyHandler = (): WebHandler => {
  let loading: Promise<WebHandler> | undefined;

  // Imported on the first request, so importing createOvernote doesn't load Effect.
  return async (request) => {
    loading ??= import("../server/handler").then((server) =>
      server.makeWebHandler(),
    );
    return (await loading)(request);
  };
};

export const createOvernote = ({
  projectId,
  enabled = isEnabledByDefault(),
}: OvernoteOptions): Overnote => ({
  projectId,
  enabled,
  handler: enabled ? lazyHandler() : notFound,
});
