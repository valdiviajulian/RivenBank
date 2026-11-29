import type { cardProducts } from "@/src/db/schema/card";

export type InsertCardProduct = typeof cardProducts.$inferInsert;
export type SelectCardProduct = typeof cardProducts.$inferSelect;

export type AvailableCardProduct = Pick<
  SelectCardProduct,
  | "id"
  | "slug"
  | "name"
  | "type"
  | "tier"
  | "defaultLimitCents"
  | "annualFeeCents"
  | "cashbackBps"
  | "requiresApplication"
> & { requirements: string[] };

export type CardProductWithCreator = SelectCardProduct & {
  creator: {
    id: string;
    name: string;
  } | null;
};
