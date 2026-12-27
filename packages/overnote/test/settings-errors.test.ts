import { expect, it } from "vitest";
import { SecretMissing } from "../src/server/auth-errors";
import { DatabaseUrlMissing } from "../src/server/db/errors";

it.each([
  [new DatabaseUrlMissing(), "Set DATABASE_URL."],
  [new SecretMissing(), "Set OVERNOTE_SECRET."],
])("lets Next.js log %s", (error, hint) => {
  expect(error.message).toContain(hint);
  expect(error.stack).toContain(hint);

  // The Next.js dev server assigns the message of every error it logs.
  expect(() => {
    error.message = "Changed";
  }).not.toThrow();
});
