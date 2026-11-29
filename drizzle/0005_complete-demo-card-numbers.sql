ALTER TABLE "cards" ADD COLUMN "card_number" text;--> statement-breakpoint
-- Preserve existing card endings while assigning a distinct demo number to each row.
WITH numbered_cards AS (
  SELECT "id", '0000' || lpad((row_number() OVER (ORDER BY "id"))::text, 8, '0') || "last4" AS number
  FROM "cards"
)
UPDATE "cards" SET "card_number" = numbered_cards.number
FROM numbered_cards WHERE "cards"."id" = numbered_cards."id";--> statement-breakpoint
ALTER TABLE "cards" ALTER COLUMN "card_number" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_card_number_unique" UNIQUE("card_number");--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_demo_number_format" CHECK ("cards"."card_number" ~ '^0000[0-9]{12}$' and right("cards"."card_number", 4) = "cards"."last4");
