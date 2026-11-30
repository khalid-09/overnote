import type { NextConfig } from "next";
import { makeWebHandler, type WebHandler } from "@/server/handler";

export {
  default as OvernoteToolbar,
  type OvernoteToolbarProps,
} from "@/next/overnote-toolbar";

// Placeholder: will add the Overnote admin routes to the host app.
export function withOvernote(nextConfig: NextConfig = {}): NextConfig {
  return nextConfig;
}

export type OvernoteRouteHandlers = {
  GET: WebHandler;
  POST: WebHandler;
  PATCH: WebHandler;
  DELETE: WebHandler;
};

// Used in the host app's app/api/overnote/[[...path]]/route.ts:
//
//   export const { GET, POST, PATCH, DELETE } = createRouteHandlers();
export function createRouteHandlers(): OvernoteRouteHandlers {
  const handler = makeWebHandler();
  return { GET: handler, POST: handler, PATCH: handler, DELETE: handler };
}
