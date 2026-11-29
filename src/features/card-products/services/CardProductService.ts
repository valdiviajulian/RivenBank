import type { CreateCardProductInput } from "../schemas/cardProductSchema";
import type { CardProductWithCreator } from "../types";
import {
  cardProductRepository,
  type ICardProductRepository,
} from "./CardProductRepository";

class CardProductService {
  constructor(private cardProductRepository: ICardProductRepository) {}

  async createCardProduct(data: CreateCardProductInput, userId: string) {
    await this.cardProductRepository.create({
      ...data,
      createdBy: userId,
    });
  }

  async getAllCardProduct(): Promise<CardProductWithCreator[]> {
    return this.cardProductRepository.getAll();
  }

  async getCardProductDetails(cardProductSlug: string) {
    return this.cardProductRepository.findById(cardProductSlug);
  }
  async getCardProductsCount() {
    return this.cardProductRepository.getCount();
  }

  async getAvailableCardProducts() {
    return this.cardProductRepository.getAvailableForApplication();
  }
}

export const cardProductService = new CardProductService(cardProductRepository);
