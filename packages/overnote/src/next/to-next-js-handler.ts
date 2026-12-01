import type { Overnote } from "../core/create-overnote";
import { makeWebHandler, type WebHandler } from "../server/handler";

export type NextJsHandlers = {
  GET: WebHandler;
  POST: WebHandler;
  PATCH: WebHandler;
  DELETE: WebHandler;
};

const notFound: WebHandler = async () => new Response(null, { status: 404 });

// Used in the host app's app/api/overnote/[[...path]]/route.ts:
//
//   export const { GET, POST, PATCH, DELETE } = toNextJsHandler(overnote);
//
// When Overnote is off, every route answers 404, so a production site
// exposes no Overnote API.
export const toNextJsHandler = (overnote: Overnote): NextJsHandlers => {
  const handler = overnote.enabled ? makeWebHandler() : notFound;
  return { GET: handler, POST: handler, PATCH: handler, DELETE: handler };
};
