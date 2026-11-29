import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomInt,
} from "node:crypto";

const demoNumberPattern = /^[1-9][0-9]{15}$/;

/** A random 16-digit identifier for Riven's simulation, without a fixed prefix. */
export function generateCardNumber(
  last4 = randomInt(10_000).toString().padStart(4, "0"),
): string {
  if (!/^[0-9]{4}$/.test(last4))
    throw new Error("La terminación debe tener 4 dígitos.");
  return `${randomInt(100_000_000_000, 1_000_000_000_000)}${last4}`;
}

export function getCardEncryptionKey(): Buffer {
  const key = process.env.CARD_PAN_ENCRYPTION_KEY;
  if (!key || !/^[0-9a-f]{64}$/i.test(key)) {
    throw new Error(
      "CARD_PAN_ENCRYPTION_KEY debe tener 64 dígitos hexadecimales.",
    );
  }
  return Buffer.from(key, "hex");
}

export function encryptCardNumber(
  cardNumber: string,
  key = getCardEncryptionKey(),
): string {
  if (!demoNumberPattern.test(cardNumber))
    throw new Error("El número de prueba no es válido.");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([
    cipher.update(cardNumber, "utf8"),
    cipher.final(),
  ]);
  return `v1.${[iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".")}`;
}

/** Also reads legacy demo-UUID values so existing cards can be migrated. */
export function decryptCardNumber(
  encrypted: string,
  key = getCardEncryptionKey(),
): string {
  const [version, ivText, tagText, ciphertextText, extra] =
    encrypted.split(".");
  if (
    version !== "v1" ||
    !ivText ||
    !tagText ||
    !ciphertextText ||
    extra !== undefined
  ) {
    throw new Error("El formato del número cifrado no es válido.");
  }
  const iv = Buffer.from(ivText, "base64url");
  const tag = Buffer.from(tagText, "base64url");
  if (iv.length !== 12 || tag.length !== 16)
    throw new Error("El número cifrado está incompleto.");
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertextText, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
