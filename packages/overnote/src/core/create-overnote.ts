export type OvernoteOptions = {
  projectId: string;
  /** Defaults to on in development and Vercel previews, off everywhere else. */
  enabled?: boolean;
};

export type Overnote = {
  readonly projectId: string;
  readonly enabled: boolean;
};

const isEnabledByDefault = (): boolean =>
  process.env["NODE_ENV"] === "development" ||
  process.env["VERCEL_ENV"] === "preview";

export const createOvernote = ({
  projectId,
  enabled = isEnabledByDefault(),
}: OvernoteOptions): Overnote => ({ projectId, enabled });
