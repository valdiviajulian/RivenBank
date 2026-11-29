import assert from "node:assert/strict";
import { test } from "node:test";
import { createCipheriv, randomBytes } from "node:crypto";
import {
  decryptCardNumber,
  encryptCardNumber,
  generateCardNumber,
  getCardEncryptionKey,
} from "../utils/cardNumber";

test("genera números completos de prueba y conserva terminaciones con ceros", () => {
  for (const ending of ["0000", "0007", "0420", "9999"]) {
    const number = generateCardNumber(ending);
    assert.match(number, /^[1-9][0-9]{15}$/);
    assert.equal(number.startsWith("0000"), false);
    assert.equal(number.slice(-4), ending);
  }
  for (const ending of ["", "123", "12345", "abcd"]) {
    assert.throws(() => generateCardNumber(ending));
  }
  assert.match(generateCardNumber(), /^[1-9][0-9]{15}$/);
});

test("cifra el número completo y usa un IV diferente en cada cifrado", () => {
  const key = randomBytes(32);
  const number = generateCardNumber();
  const encrypted = encryptCardNumber(number, key);
  assert.notEqual(encrypted, number);
  assert.match(encrypted, /^v1\.[^.]+\.[^.]+\.[^.]+$/);
  assert.equal(decryptCardNumber(encrypted, key), number);
  assert.notEqual(encryptCardNumber(number, key), encrypted);
  assert.throws(() => encryptCardNumber("123", key));
  assert.throws(() => encryptCardNumber("0000000000010123", key));
  assert.throws(() => decryptCardNumber(encrypted, randomBytes(32)));
  const pieces = encrypted.split(".");
  const ciphertext = Buffer.from(pieces[3], "base64url");
  ciphertext[0] ^= 1;
  pieces[3] = ciphertext.toString("base64url");
  assert.throws(() => decryptCardNumber(pieces.join("."), key));
});

test("puede leer el identificador anterior para sincronizar tarjetas existentes", () => {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const legacy = "demo-00000000-0000-4000-8000-000000000000-0123";
  const ciphertext = Buffer.concat([
    cipher.update(legacy, "utf8"),
    cipher.final(),
  ]);
  const encrypted = `v1.${[iv, cipher.getAuthTag(), ciphertext].map((value) => value.toString("base64url")).join(".")}`;
  assert.equal(decryptCardNumber(encrypted, key), legacy);
  for (const value of ["", "v2.a.b.c", "v1.a.b.c", "v1.a.b.c.d"]) {
    assert.throws(() => decryptCardNumber(value, key));
  }
});

test("exige una clave AES válida sin generar una nueva silenciosamente", () => {
  const original = process.env.CARD_PAN_ENCRYPTION_KEY;
  try {
    for (const key of [undefined, "", "123", "g".repeat(64)]) {
      if (key === undefined) delete process.env.CARD_PAN_ENCRYPTION_KEY;
      else process.env.CARD_PAN_ENCRYPTION_KEY = key;
      assert.throws(() => getCardEncryptionKey());
    }
    process.env.CARD_PAN_ENCRYPTION_KEY = "ab".repeat(32);
    assert.equal(getCardEncryptionKey().length, 32);
  } finally {
    if (original === undefined) delete process.env.CARD_PAN_ENCRYPTION_KEY;
    else process.env.CARD_PAN_ENCRYPTION_KEY = original;
  }
});
