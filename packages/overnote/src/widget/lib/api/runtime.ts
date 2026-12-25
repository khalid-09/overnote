import { Layer, ManagedRuntime } from "effect";
import { FetchHttpClient } from "effect/http";
import { ApiClient } from "./api-client";

// One runtime for the whole widget: it builds the layers once and lets plain
// Solid code call into Effect.
export const runtime = ManagedRuntime.make(
  ApiClient.layer.pipe(Layer.provideMerge(FetchHttpClient.layer)),
);
