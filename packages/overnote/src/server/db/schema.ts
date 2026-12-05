import {
  index,
  jsonb,
  pgSchema,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Its own schema, so the tables never collide with the app's.
export const overnoteSchema = pgSchema("overnote");

export const comments = overnoteSchema.table(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    path: text("path").notNull(),
    body: text("body").notNull(),
    anchor: jsonb("anchor")
      .$type<{
        selector: string;
        text: string;
        x: number;
        y: number;
      }>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    editedAt: timestamp("edited_at", { withTimezone: true }),
  },
  (table) => [index("comments_path_index").on(table.path)],
);
