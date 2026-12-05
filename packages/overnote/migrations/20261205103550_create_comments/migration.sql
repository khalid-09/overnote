CREATE SCHEMA "overnote";
--> statement-breakpoint
CREATE TABLE "overnote"."comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"path" text NOT NULL,
	"body" text NOT NULL,
	"anchor" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"edited_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "comments_path_index" ON "overnote"."comments" ("path");