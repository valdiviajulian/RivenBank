import { relations } from "drizzle-orm";
import * as schema from "../schema";

export const usersRelations = relations(schema.users, ({ many }) => ({
  sessions: many(schema.sessions),
  accounts: many(schema.accounts),
}));

export const sessionsRelations = relations(schema.sessions, ({ one }) => ({
  user: one(schema.users, {
    fields: [schema.sessions.userId],
    references: [schema.users.id],
  }),
}));

export const accountsRelations = relations(schema.accounts, ({ one }) => ({
  user: one(schema.users, {
    fields: [schema.accounts.userId],
    references: [schema.users.id],
  }),
}));


