import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgSchema,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { Role } from "../../domain/person";

// Its own schema, so the tables never collide with the app's.
export const overnoteSchema = pgSchema("overnote");

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const users = overnoteSchema.table("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role", { enum: Role.literals }).notNull().default("member"),
  // Removed people keep their row, so their comments keep a name.
  disabledAt: timestamptz("disabled_at"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
  updatedAt: timestamptz("updated_at").notNull().defaultNow(),
});

// Better Auth reads and writes sessions, accounts and verifications, so their
// columns follow its schema, including the OAuth ones that stay empty for now.
export const sessions = overnoteSchema.table(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    token: text("token").notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamptz("expires_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull().defaultNow(),
  },
  (table) => [index("sessions_user_id_index").on(table.userId)],
);

export const accounts = overnoteSchema.table(
  "accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamptz("access_token_expires_at"),
    refreshTokenExpiresAt: timestamptz("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull().defaultNow(),
  },
  (table) => [index("accounts_user_id_index").on(table.userId)],
);

export const verifications = overnoteSchema.table(
  "verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamptz("expires_at").notNull(),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at").notNull().defaultNow(),
  },
  (table) => [index("verifications_identifier_index").on(table.identifier)],
);

/** How often each address tried to log in. Better Auth reads and writes it. */
export const rateLimits = overnoteSchema.table("rate_limits", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/** Team invites that haven't been used yet. Joining deletes the row. */
export const invites = overnoteSchema.table("invites", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  role: text("role", { enum: Role.literals }).notNull(),
  invitedBy: uuid("invited_by")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamptz("expires_at").notNull(),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

export const reviewers = overnoteSchema.table("reviewers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  // The link is signed from the id and this number, so it can be copied again
  // without being stored. Raising the number ends the old link.
  linkVersion: integer("link_version").notNull().default(1),
  lastSeenAt: timestamptz("last_seen_at"),
  disabledAt: timestamptz("disabled_at"),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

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
    // The author is one of these. Comments from before login have neither.
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewerId: uuid("reviewer_id").references(() => reviewers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    editedAt: timestamptz("edited_at"),
    resolvedAt: timestamptz("resolved_at"),
  },
  (table) => [
    index("comments_path_index").on(table.path),
    check(
      "comments_one_author_check",
      sql`num_nonnulls(${table.userId}, ${table.reviewerId}) <= 1`,
    ),
  ],
);

export const replies = overnoteSchema.table(
  "replies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    commentId: uuid("comment_id")
      .notNull()
      .references(() => comments.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    // The author is one of these.
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewerId: uuid("reviewer_id").references(() => reviewers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    editedAt: timestamptz("edited_at"),
  },
  (table) => [
    index("replies_comment_id_index").on(table.commentId),
    check(
      "replies_one_author_check",
      sql`num_nonnulls(${table.userId}, ${table.reviewerId}) <= 1`,
    ),
  ],
);
