import {
  check,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth-schema";

export const bankAccountType = pgEnum("bank_account_type", [
  "deposit",
  "credit",
]);

export const bankAccounts = pgTable(
  "bank_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accountNumber: text("account_number").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: bankAccountType("type").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    unique("bank_accounts_user_type_unique").on(t.userId, t.type),
    check(
      "bank_accounts_number_format",
      sql`${t.accountNumber} ~ '^[1-9][0-9]{11}$'`,
    ),
  ],
);
