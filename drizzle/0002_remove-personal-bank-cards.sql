LOCK TABLE "public"."bank_cards" IN ACCESS EXCLUSIVE MODE;
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "public"."bank_cards" LIMIT 1) THEN
    RAISE EXCEPTION 'Cannot remove bank_cards while it contains data';
  END IF;
END $$;
--> statement-breakpoint
DROP TABLE "public"."bank_cards";
