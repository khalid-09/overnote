export type PostgresAdapter = {
  /** Postgres connection string. */
  readonly url: string;
};

/** Stores comments in Postgres, in tables under an `overnote` schema. */
export const postgresAdapter = ({ url }: PostgresAdapter): PostgresAdapter => ({
  url,
});
