import "dotenv/config";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import {
  decryptCardNumber,
  encryptCardNumber,
  generateCardNumber,
  getCardEncryptionKey,
} from "../src/features/cards/utils/cardNumber";

async function main() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL es obligatoria para migrar.");
  // Check the key before altering the schema or assigning numbers.
  const key = getCardEncryptionKey();
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const existing = await pool.query<{ cards: string | null }>(
      "SELECT to_regclass('public.cards')::text AS cards",
    );
    if (existing.rows[0].cards) {
      const encrypted = await pool.query<{ pan_encrypted: string }>(
        "SELECT pan_encrypted FROM cards",
      );
      for (const card of encrypted.rows)
        decryptCardNumber(card.pan_encrypted, key);
    }
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query<{
        id: string;
        card_number: string;
        pan_encrypted: string;
        last4: string;
      }>("SELECT id, card_number, pan_encrypted, last4 FROM cards FOR UPDATE");
      const assignedNumbers = new Set(rows.map((card) => card.card_number));
      let synchronized = 0;
      let randomized = 0;
      for (const card of rows) {
        let cardNumber = card.card_number;
        if (cardNumber.startsWith("0000")) {
          do {
            cardNumber = generateCardNumber(card.last4);
          } while (assignedNumbers.has(cardNumber));
          assignedNumbers.add(cardNumber);
          randomized++;
        }
        if (
          cardNumber === card.card_number &&
          decryptCardNumber(card.pan_encrypted, key) === cardNumber
        )
          continue;
        await client.query(
          "UPDATE cards SET card_number = $1, pan_encrypted = $2 WHERE id = $3",
          [cardNumber, encryptCardNumber(cardNumber, key), card.id],
        );
        synchronized++;
      }
      await client.query(
        "ALTER TABLE cards VALIDATE CONSTRAINT cards_demo_number_format",
      );
      await client.query("COMMIT");
      console.log(
        `Migraciones aplicadas. ${rows.length} tarjetas con número completo; ${randomized} números aleatorizados; ${synchronized} cifrados sincronizados.`,
      );
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? error.message
      : "No se pudieron aplicar las migraciones.",
  );
  process.exitCode = 1;
});
