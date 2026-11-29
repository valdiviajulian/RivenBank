ALTER TABLE "cards" DROP CONSTRAINT "cards_demo_number_format";--> statement-breakpoint
-- db:migrate replaces legacy numbers and validates this constraint in the same backfill transaction.
ALTER TABLE "cards" ADD CONSTRAINT "cards_demo_number_format" CHECK ("cards"."card_number" ~ '^[1-9][0-9]{15}$' and right("cards"."card_number", 4) = "cards"."last4") NOT VALID;
