CREATE TYPE "public"."card_application_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."card_status" AS ENUM('active', 'frozen', 'blocked', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."card_type" AS ENUM('debit', 'credit');--> statement-breakpoint
CREATE TABLE "card_products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"type" "card_type" NOT NULL,
	"tier" integer NOT NULL,
	"default_limit_cents" bigint,
	"annual_fee_cents" bigint DEFAULT 0 NOT NULL,
	"cashback_bps" integer DEFAULT 0 NOT NULL,
	"invite_only" boolean DEFAULT false NOT NULL,
	"requires_application" boolean DEFAULT false NOT NULL,
	"requirements" jsonb,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "card_products_slug_unique" UNIQUE("slug"),
	CONSTRAINT "card_products_tier_unique" UNIQUE("tier")
);
--> statement-breakpoint
ALTER TABLE "card_products" ADD CONSTRAINT "card_products_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;