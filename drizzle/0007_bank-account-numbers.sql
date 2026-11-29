ALTER TABLE "bank_accounts" ADD COLUMN "account_number" text;--> statement-breakpoint
-- The table is locked by ALTER TABLE for this transaction, so the backfill can
-- reject candidate collisions before the unique constraint is added.
DO $$
DECLARE
  current_account record;
  candidate text;
BEGIN
  FOR current_account IN SELECT "id" FROM "bank_accounts" WHERE "account_number" IS NULL LOOP
    LOOP
      candidate := (100000000000 + floor(random() * 900000000000)::bigint)::text;
      IF NOT EXISTS (SELECT 1 FROM "bank_accounts" WHERE "account_number" = candidate) THEN
        UPDATE "bank_accounts" SET "account_number" = candidate WHERE "id" = current_account."id";
        EXIT;
      END IF;
    END LOOP;
  END LOOP;
END;
$$;--> statement-breakpoint
ALTER TABLE "bank_accounts" ALTER COLUMN "account_number" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_account_number_unique" UNIQUE("account_number");--> statement-breakpoint
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_number_format" CHECK ("bank_accounts"."account_number" ~ '^[1-9][0-9]{11}$');
