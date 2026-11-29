import type { DatabaseTransaction } from "@/src/db";
import type { SelectCardProduct } from "../../card-products/types";
import { cardRepository, type ICardRepository } from "./CardRepository";
import {
  encryptCardNumber,
  generateCardNumber,
  getCardEncryptionKey,
} from "../utils/cardNumber";

class CardService {
  constructor(private cardRepository: ICardRepository) {}

  async issueCard(
    product: SelectCardProduct,
    user: { id: string; name: string },
    transaction: DatabaseTransaction,
    review?: { applicationId: string; approvedLimitCents: number | null },
  ): Promise<boolean> {
    const key = getCardEncryptionKey();
    const cardNumber = generateCardNumber();
    const last4 = cardNumber.slice(-4);
    const panEncrypted = encryptCardNumber(cardNumber, key);

    const accountId = await this.cardRepository.getOrCreateAccount(
      user.id,
      product.type === "debit" ? "deposit" : "credit",
      transaction,
    );
    const now = new Date();

    return this.cardRepository.create(
      {
        userId: user.id,
        accountId,
        productId: product.id,
        applicationId: review?.applicationId,
        holderName: user.name,
        cardNumber,
        last4,
        panEncrypted,
        expMonth: now.getUTCMonth() + 1,
        expYear: now.getUTCFullYear() + 3,
        creditLimitCents:
          product.type === "credit"
            ? review
              ? review.approvedLimitCents
              : product.defaultLimitCents
            : null,
      },
      transaction,
    );
  }

  async getUserCards(userId: string) {
    return await this.cardRepository.findById(userId);
  }
}

export const cardService = new CardService(cardRepository);
