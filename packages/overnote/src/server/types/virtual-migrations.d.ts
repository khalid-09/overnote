declare module "virtual:overnote-migrations" {
  /** Migration SQL by folder name. */
  const migrations: Record<string, string>;
  export default migrations;
}
