export type OvernoteOptions = {
  projectId: string;
  // Defaults to on in development and on Vercel preview deployments, and off
  // everywhere else, so production visitors never get the toolbar.
  enabled?: boolean;
};

export type Overnote = {
  readonly projectId: string;
  readonly enabled: boolean;
};

function isEnabledByDefault(): boolean {
  return (
    process.env["NODE_ENV"] === "development" ||
    process.env["VERCEL_ENV"] === "preview"
  );
}

export function createOvernote({
  projectId,
  enabled = isEnabledByDefault(),
}: OvernoteOptions): Overnote {
  return { projectId, enabled };
}
