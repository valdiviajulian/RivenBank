import { and, desc, eq, sql } from "drizzle-orm";
import { db, type DatabaseTransaction } from "@/src/db";
import { bankAccounts, cardProducts, cards } from "@/src/db/schema";
import type { BankAccountType, InsertCard, UserCard } from "../types";
import { generateAccountNumber } from "../../bank-accounts/utils/accountNumber";

export interface ICardRepository {
  getOrCreateAccount(
    userId: string,
    type: BankAccountType,
    transaction: DatabaseTransaction,
  ): Promise<string>;
  create(data: InsertCard, transaction: DatabaseTransaction): Promise<boolean>;
  findById(userId: string): Promise<UserCard[]>;
}

class CardRepository implements ICardRepository {
  async getOrCreateAccount(
    userId: string,
    type: BankAccountType,
    transaction: DatabaseTransaction,
  ): Promise<string> {
    const [created] = await transaction
      .insert(bankAccounts)
      .values({ userId, type, accountNumber: generateAccountNumber() })
      .onConflictDoNothing({ target: [bankAccounts.userId, bankAccounts.type] })
      .returning({ id: bankAccounts.id });

    if (created) return created.id;

    const [account] = await transaction
      .select({ id: bankAccounts.id })
      .from(bankAccounts)
      .where(and(eq(bankAccounts.userId, userId), eq(bankAccounts.type, type)));

    if (!account) throw new Error("No se encontró la cuenta bancaria.");
    return account.id;
  }

  async create(
    data: InsertCard,
    transaction: DatabaseTransaction,
  ): Promise<boolean> {
    const [result] = await transaction
      .insert(cards)
      .values(data)
      .onConflictDoNothing({
        target: [cards.userId, cards.productId],
        where: sql`"status" in ('active', 'frozen') and "is_disposable" = false`,
      })
      .returning({ id: cards.id });

    return result !== undefined;
  }

  async findById(userId: string): Promise<UserCard[]> {
    const result = await db
      .select({
        id: cards.id,
        status: cards.status,
        holderName: cards.holderName,
        cardNumber: cards.cardNumber,
        accountNumber: bankAccounts.accountNumber,
        last4: cards.last4,
        expMonth: cards.expMonth,
        expYear: cards.expYear,
        creditLimitCents: cards.creditLimitCents,
        productName: cardProducts.name,
        productSlug: cardProducts.slug,
        productType: cardProducts.type,
      })
      .from(cards)
      .innerJoin(cardProducts, eq(cards.productId, cardProducts.id))
      .innerJoin(bankAccounts, eq(cards.accountId, bankAccounts.id))
      .where(eq(cards.userId, userId))
      .orderBy(desc(cards.createdAt), cards.id);

    return result;
  }
}

export const cardRepository = new CardRepository();
