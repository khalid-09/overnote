import { isCancel, password } from "@clack/prompts";

const EXAMPLE = "postgres://user:password@host/database";

/** Says what's wrong with a Postgres URL, or answers `undefined` if it's fine. */
export const checkDatabaseUrl = (value = ""): string | undefined => {
  if (!value.trim()) return "Overnote saves comments here, so it needs one.";

  const url = URL.parse(value.trim());
  const isPostgres =
    url?.protocol === "postgres:" || url?.protocol === "postgresql:";
  return isPostgres && url?.hostname
    ? undefined
    : `That isn't a Postgres URL. It looks like ${EXAMPLE}`;
};

/** Answers `null` when the user backs out. */
export const askDatabaseUrl = async (): Promise<string | null> => {
  const answer = await password({
    message: `What's your Postgres database URL? (${EXAMPLE})`,
    validate: checkDatabaseUrl,
  });
  return isCancel(answer) ? null : answer.trim();
};
