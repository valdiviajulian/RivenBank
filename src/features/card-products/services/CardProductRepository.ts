import { and, asc, count, eq, getTableColumns } from "drizzle-orm";
import { db, type DatabaseTransaction } from "@/src/db";
import type {
  CardProductWithCreator,
  AvailableCardProduct,
  InsertCardProduct,
  SelectCardProduct,
} from "../types";
import { cardProducts } from "@/src/db/schema/card";
import { users } from "@/src/db/schema/auth-schema";

export interface ICardProductRepository {
  create(data: InsertCardProduct): Promise<SelectCardProduct>;
  getAll(): Promise<CardProductWithCreator[]>;
  findById(cardProductSlug: string): Promise<SelectCardProduct>;
  getCount(): Promise<number>;
  getAvailableForApplication(): Promise<AvailableCardProduct[]>;
  findAvailableById(
    id: string,
    transaction: DatabaseTransaction,
  ): Promise<SelectCardProduct | undefined>;
}

class CardProductRepository implements ICardProductRepository {
  async create(data: InsertCardProduct): Promise<SelectCardProduct> {
    const [result] = await db.insert(cardProducts).values(data).returning();
    return result;
  }

  async getAll(): Promise<CardProductWithCreator[]> {
    return db
      .select({
        ...getTableColumns(cardProducts),
        creator: {
          id: users.id,
          name: users.name,
        },
      })
      .from(cardProducts)
      .leftJoin(users, eq(cardProducts.createdBy, users.id))
      .orderBy(asc(cardProducts.tier), asc(cardProducts.name));
  }

  async findById(cardProductSlug: string): Promise<SelectCardProduct> {
    const [result] = await db
      .select()
      .from(cardProducts)
      .where(eq(cardProducts.slug, cardProductSlug))
      .limit(1);

    return result;
  }

  async getCount(): Promise<number> {
    const [result] = await db.select({ total: count() }).from(cardProducts);
    return result.total;
  }

  async getAvailableForApplication(): Promise<AvailableCardProduct[]> {
    const products = await db
      .select({
        id: cardProducts.id,
        slug: cardProducts.slug,
        name: cardProducts.name,
        type: cardProducts.type,
        tier: cardProducts.tier,
        defaultLimitCents: cardProducts.defaultLimitCents,
        annualFeeCents: cardProducts.annualFeeCents,
        cashbackBps: cardProducts.cashbackBps,
        requiresApplication: cardProducts.requiresApplication,
        requirements: cardProducts.requirements,
      })
      .from(cardProducts)
      .where(
        and(
          eq(cardProducts.isActive, true),
          eq(cardProducts.inviteOnly, false),
        ),
      )
      .orderBy(asc(cardProducts.tier), asc(cardProducts.name));

    return products.map((product) => ({
      ...product,
      requirements: Array.isArray(product.requirements)
        ? product.requirements.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
    }));
  }

  async findAvailableById(
    id: string,
    transaction: DatabaseTransaction,
  ): Promise<SelectCardProduct | undefined> {
    const [product] = await transaction
      .select()
      .from(cardProducts)
      .where(
        and(
          eq(cardProducts.id, id),
          eq(cardProducts.isActive, true),
          eq(cardProducts.inviteOnly, false),
        ),
      )
      .for("share");

    return product;
  }
}

export const cardProductRepository = new CardProductRepository();
