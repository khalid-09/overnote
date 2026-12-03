import type { Overnote } from "../core/create-overnote";
import type { WebHandler } from "../server/handler";

export type NextJsHandlers = {
  GET: WebHandler;
  POST: WebHandler;
  PATCH: WebHandler;
  DELETE: WebHandler;
};

/**
 * Serves the Overnote API from a Next.js route. Every route answers 404 when
 * Overnote is off.
 *
 * @example
 * // app/api/overnote/[[...path]]/route.ts
 * export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
 */
export const toNextJsHandler = ({ handler }: Overnote): NextJsHandlers => ({
  GET: handler,
  POST: handler,
  PATCH: handler,
  DELETE: handler,
});
