import { count, desc, eq, sql } from "drizzle-orm";
import { db, type DatabaseTransaction } from "@/src/db";
import { cardApplications, cardProducts, users } from "@/src/db/schema";
import type { CardApplicationSelect, CardApplicationSummary } from "../types";
import type { CardApplicationReviewInput } from "../schemas/cardApplicationReviewSchema";

type ReviewContext = {
  application: CardApplicationSelect;
  product: typeof cardProducts.$inferSelect;
  applicant: { id: string; name: string };
};

export interface ICardApplicationRepository {
  create(
    productId: string,
    userId: string,
    transaction: DatabaseTransaction,
  ): Promise<CardApplicationSelect | undefined>;
  getCount(): Promise<number>;
  getApplications(): Promise<CardApplicationSummary[]>;
  findById(ApplicationId: string): Promise<CardApplicationSelect | undefined>;
  findForReview(
    id: string,
    transaction: DatabaseTransaction,
  ): Promise<ReviewContext | undefined>;
  update(
    ApplicationId: string,
    data: CardApplicationReviewInput & { reviewedBy: string; reviewedAt: Date },
    transaction: DatabaseTransaction,
  ): Promise<void>;
}

class CardApplicationRepository implements ICardApplicationRepository {
  async create(
    productId: string,
    userId: string,
    transaction: DatabaseTransaction,
  ): Promise<CardApplicationSelect | undefined> {
    const [result] = await transaction
      .insert(cardApplications)
      .values({ productId, userId })
      .onConflictDoNothing({
        target: [cardApplications.userId, cardApplications.productId],
        where: sql`"status" = 'pending'`,
      })
      .returning();

    return result;
  }

  async getCount(): Promise<number> {
    const [result] = await db.select({ total: count() }).from(cardApplications);
    return result.total;
  }

  async getApplications(): Promise<CardApplicationSummary[]> {
    return db
      .select({
        id: cardApplications.id,
        status: cardApplications.status,
        createdAt: cardApplications.createdAt,
        applicantName: users.name,
        applicantEmail: users.email,
        productName: cardProducts.name,
        productType: cardProducts.type,
      })
      .from(cardApplications)
      .innerJoin(users, eq(cardApplications.userId, users.id))
      .innerJoin(cardProducts, eq(cardApplications.productId, cardProducts.id))
      .orderBy(
        sql`case when ${cardApplications.status} = 'pending' then 0 else 1 end`,
        desc(cardApplications.createdAt),
        cardApplications.id,
      );
  }

  async findById(
    ApplicationId: string,
  ): Promise<CardApplicationSelect | undefined> {
    const [result] = await db
      .select()
      .from(cardApplications)
      .where(eq(cardApplications.id, ApplicationId));

    return result;
  }

  async findForReview(
    id: string,
    transaction: DatabaseTransaction,
  ): Promise<ReviewContext | undefined> {
    const [result] = await transaction
      .select({
        application: cardApplications,
        product: cardProducts,
        applicant: { id: users.id, name: users.name },
      })
      .from(cardApplications)
      .innerJoin(cardProducts, eq(cardApplications.productId, cardProducts.id))
      .innerJoin(users, eq(cardApplications.userId, users.id))
      .where(eq(cardApplications.id, id))
      .for("update", { of: cardApplications });
    return result;
  }

  async update(
    ApplicationId: string,
    data: CardApplicationReviewInput & { reviewedBy: string; reviewedAt: Date },
    transaction: DatabaseTransaction,
  ): Promise<void> {
    await transaction
      .update(cardApplications)
      .set({
        status: data.status,
        approvedLimitCents: data.approvedLimitCents,
        rejectionReason: data.rejectionReason,
        reviewedBy: data.reviewedBy,
        reviewedAt: data.reviewedAt,
      })
      .where(eq(cardApplications.id, ApplicationId));
  }
}

export const cardApplicationRepository = new CardApplicationRepository();
