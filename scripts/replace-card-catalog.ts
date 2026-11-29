import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { cardApplications, cardProducts, cards } from "../src/db/schema";
import { cardCatalog } from "../src/features/card-products/data/cardCatalog";

async function main() {
  if (!process.argv.includes("--replace-existing")) {
    throw new Error("Para reemplazar productos, tarjetas emitidas y solicitudes, agrega --replace-existing.");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL es obligatoria.");

  const result = await db.transaction(async (transaction) => {
    // Serialize catalog replacement against requests, reviews and card issuance.
    await transaction.execute(sql`LOCK TABLE card_products, card_applications, cards IN ACCESS EXCLUSIVE MODE`);
    const removedCards = await transaction.delete(cards).returning({ id: cards.id });
    const removedApplications = await transaction.delete(cardApplications).returning({ id: cardApplications.id });
    const removedProducts = await transaction.delete(cardProducts).returning({ id: cardProducts.id });
    const products = await transaction.insert(cardProducts).values(cardCatalog).returning({ name: cardProducts.name, type: cardProducts.type, tier: cardProducts.tier, requiresApplication: cardProducts.requiresApplication });
    return {
      removedCards: removedCards.length,
      removedApplications: removedApplications.length,
      removedProducts: removedProducts.length,
      products,
    };
  });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "No se pudo reemplazar el catálogo.");
  process.exitCode = 1;
}).finally(() => db.$client.end());
