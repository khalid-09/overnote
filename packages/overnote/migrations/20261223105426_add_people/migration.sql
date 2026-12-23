CREATE TABLE "overnote"."accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "overnote"."invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"role" text NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "overnote"."reviewers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"link_version" integer DEFAULT 1 NOT NULL,
	"last_seen_at" timestamp with time zone,
	"disabled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "overnote"."sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"token" text NOT NULL UNIQUE,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "overnote"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" text DEFAULT 'member' NOT NULL,
	"disabled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "overnote"."verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "overnote"."comments" ADD COLUMN "user_id" uuid;--> statement-breakpoint
ALTER TABLE "overnote"."comments" ADD COLUMN "reviewer_id" uuid;--> statement-breakpoint
CREATE INDEX "accounts_user_id_index" ON "overnote"."accounts" ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_index" ON "overnote"."sessions" ("user_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier_index" ON "overnote"."verifications" ("identifier");--> statement-breakpoint
ALTER TABLE "overnote"."accounts" ADD CONSTRAINT "accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "overnote"."users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "overnote"."comments" ADD CONSTRAINT "comments_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "overnote"."users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "overnote"."comments" ADD CONSTRAINT "comments_reviewer_id_reviewers_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "overnote"."reviewers"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "overnote"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "overnote"."users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "overnote"."comments" ADD CONSTRAINT "comments_one_author_check" CHECK (num_nonnulls("user_id", "reviewer_id") <= 1);