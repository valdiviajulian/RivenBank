import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth-schema";
import { bankAccounts } from "./bank-account";
import { sql } from "drizzle-orm";

export const cardType = pgEnum("card_type", ["debit", "credit"]);

export const cardStatus = pgEnum("card_status", [
  "active",
  "frozen",
  "blocked",
  "cancelled",
]);

export const cardAplicationStatus = pgEnum("card_application_status", [
  "pending",
  "approved",
  "rejected",
]);

export const cardProducts = pgTable("card_products", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  type: cardType("type").notNull(),
  tier: integer("tier").notNull().unique(),
  defaultLimitCents: bigint("default_limit_cents", { mode: "number" }),
  annualFeeCents: bigint("annual_fee_cents", { mode: "number" })
    .notNull()
    .default(0),
  cashbackBps: integer("cashback_bps").notNull().default(0),
  inviteOnly: boolean("invite_only").notNull().default(false),
  requiresApplication: boolean("requires_application").notNull().default(false),
  requirements: jsonb("requirements"),
  isActive: boolean("is_active").notNull().default(true),
  createdBy: text("created_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const cardApplications = pgTable(
  "card_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => cardProducts.id),

    status: cardAplicationStatus("status").notNull().default("pending"),

    // lo llena quien revisa
    approvedLimitCents: bigint("approved_limit_cents", { mode: "number" }),
    rejectionReason: text("rejection_reason"),
    reviewedBy: text("reviewed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewedAt: timestamp("reviewed_at"),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // un cliente no puede tener dos solicitudes pendientes del mismo producto
    uniqueIndex("one_pending_application_per_product")
      .on(t.userId, t.productId)
      .where(sql`${t.status} = 'pending'`),

    // para la bandeja del analista: pendientes primero, las más antiguas arriba
    index("card_applications_status_idx").on(t.status, t.createdAt),

    // un rechazo siempre lleva motivo
    check(
      "rejected_requires_reason",
      sql`${t.status} <> 'rejected' or ${t.rejectionReason} is not null`,
    ),

    // aprobar o rechazar siempre deja constancia de quién y cuándo
    check(
      "reviewed_requires_reviewer",
      sql`${t.status} not in ('approved', 'rejected') or (${t.reviewedBy} is not null and ${t.reviewedAt} is not null)`,
    ),
  ],
);

export const cards = pgTable(
  "cards",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => bankAccounts.id),
    productId: uuid("product_id")
      .notNull()
      .references(() => cardProducts.id),
    applicationId: uuid("application_id").references(() => cardApplications.id),

    status: cardStatus("status").notNull().default("active"),
    holderName: text("holder_name").notNull(),

    // Internal demo number, not a payment-network PAN.
    cardNumber: text("card_number").notNull().unique(),
    last4: text("last4").notNull(),
    panEncrypted: text("pan_encrypted").notNull(),
    expMonth: integer("exp_month").notNull(),
    expYear: integer("exp_year").notNull(),

    creditLimitCents: bigint("credit_limit_cents", { mode: "number" }),
    monthlyLimitCents: bigint("monthly_limit_cents", { mode: "number" }),

    onlineEnabled: boolean("online_enabled").notNull().default(true),
    internationalEnabled: boolean("international_enabled")
      .notNull()
      .default(false),

    isDisposable: boolean("is_disposable").notNull().default(false),
    usedAt: timestamp("used_at"),

    frozenAt: timestamp("frozen_at"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("cards_user_idx").on(t.userId),
    index("cards_account_idx").on(t.accountId),
    check(
      "cards_demo_number_format",
      sql`${t.cardNumber} ~ '^[1-9][0-9]{15}$' and right(${t.cardNumber}, 4) = ${t.last4}`,
    ),
    uniqueIndex("one_active_card_per_product")
      .on(t.userId, t.productId)
      .where(
        sql`${t.status} in ('active', 'frozen') and ${t.isDisposable} = false`,
      ),
  ],
);
