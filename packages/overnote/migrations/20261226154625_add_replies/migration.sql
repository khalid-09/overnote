CREATE TABLE "overnote"."replies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"comment_id" uuid NOT NULL,
	"body" text NOT NULL,
	"user_id" uuid,
	"reviewer_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"edited_at" timestamp with time zone,
	CONSTRAINT "replies_one_author_check" CHECK (num_nonnulls("user_id", "reviewer_id") <= 1)
);
--> statement-breakpoint
ALTER TABLE "overnote"."comments" ADD COLUMN "resolved_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "replies_comment_id_index" ON "overnote"."replies" ("comment_id");--> statement-breakpoint
ALTER TABLE "overnote"."replies" ADD CONSTRAINT "replies_comment_id_comments_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "overnote"."comments"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "overnote"."replies" ADD CONSTRAINT "replies_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "overnote"."users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "overnote"."replies" ADD CONSTRAINT "replies_reviewer_id_reviewers_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "overnote"."reviewers"("id") ON DELETE SET NULL;