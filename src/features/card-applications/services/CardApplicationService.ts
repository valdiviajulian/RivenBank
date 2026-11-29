import { db } from "@/src/db";
import {
  cardProductRepository,
  type ICardProductRepository,
} from "../../card-products/services/CardProductRepository";
import { cardService } from "../../cards/services/CardService";
import {
  cardApplicationRepository,
  type ICardApplicationRepository,
} from "./CardApplicationRepository";
import {
  createCardApplicationReviewSchema,
  type CardApplicationReviewFormInput,
} from "../schemas/cardApplicationReviewSchema";

class CardApplicationService {
  constructor(
    private cardApplicationRepository: ICardApplicationRepository,
    private cardProductRepository: ICardProductRepository,
    private cards: Pick<typeof cardService, "issueCard">,
  ) {}

  async requestCard(productId: string, user: { id: string; name: string }) {
    return db.transaction(async (transaction) => {
      const product = await this.cardProductRepository.findAvailableById(
        productId,
        transaction,
      );

      if (!product) return "unavailable";

      if (product.requiresApplication) {
        const application = await this.cardApplicationRepository.create(
          product.id,
          user.id,
          transaction,
        );
        return application ? "application_created" : "application_pending";
      }

      const issued = await this.cards.issueCard(product, user, transaction);
      return issued ? "card_issued" : "card_exists";
    });
  }

  async getApplicationsCount() {
    return await this.cardApplicationRepository.getCount();
  }

  async getAllCardApplications() {
    return await this.cardApplicationRepository.getApplications();
  }

  async findApplicationById(ApplicationId: string) {
    return await this.cardApplicationRepository.findById(ApplicationId);
  }

  async reviewApplication(
    ApplicationId: string,
    input: CardApplicationReviewFormInput,
    reviewerId: string,
  ) {
    return db.transaction(async (transaction) => {
      const context = await this.cardApplicationRepository.findForReview(
        ApplicationId,
        transaction,
      );
      if (!context) return "not_found" as const;
      const { application, product, applicant } = context;
      if (application.status !== "pending") return "already_reviewed" as const;

      const parsed = createCardApplicationReviewSchema(product.type).safeParse(
        input,
      );

      if (!parsed.success || parsed.data.applicationId !== ApplicationId) {
        return "invalid" as const;
      }
      
      const data = parsed.data;

      if (data.status === "approved") {
        if (!product.isActive) return "unavailable" as const;
        const issued = await this.cards.issueCard(
          product,
          applicant,
          transaction,
          {
            applicationId: application.id,
            approvedLimitCents: data.approvedLimitCents,
          },
        );
        if (!issued) return "card_exists" as const;
      }

      await this.cardApplicationRepository.update(
        ApplicationId,
        {
          ...data,
          reviewedBy: reviewerId,
          reviewedAt: new Date(),
        },
        transaction,
      );
      return data.status;
    });
  }
}

export const cardApplicationService = new CardApplicationService(
  cardApplicationRepository,
  cardProductRepository,
  cardService,
);
