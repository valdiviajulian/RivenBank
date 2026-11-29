import type { bankAccounts, cardProducts, cards } from "@/src/db/schema";

export type InsertCard = typeof cards.$inferInsert;
export type SelectCard = typeof cards.$inferSelect;
export type UserCard = Pick<
  SelectCard,
  | "id"
  | "status"
  | "holderName"
  | "cardNumber"
  | "last4"
  | "expMonth"
  | "expYear"
  | "creditLimitCents"
> & {
  accountNumber: (typeof bankAccounts.$inferSelect)["accountNumber"];
  productName: (typeof cardProducts.$inferSelect)["name"];
  productSlug: (typeof cardProducts.$inferSelect)["slug"];
  productType: (typeof cardProducts.$inferSelect)["type"];
};
export type BankAccountType = (typeof bankAccounts.$inferSelect)["type"];
