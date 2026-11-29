import assert from "node:assert/strict";
import { test } from "node:test";
import { cardCatalog } from "../data/cardCatalog";

test("el catálogo tiene dos tarjetas de débito y cuatro de crédito", () => {
  assert.equal(cardCatalog.length, 6);
  assert.equal(cardCatalog.filter((product) => product.type === "debit").length, 2);
  assert.equal(cardCatalog.filter((product) => product.type === "credit").length, 4);
  assert.equal(new Set(cardCatalog.map((product) => product.slug)).size, 6);
  assert.equal(new Set(cardCatalog.map((product) => product.tier)).size, 6);
});

test("solo Esencial se emite directamente; todos los créditos y el segundo débito requieren solicitud", () => {
  assert.deepEqual(cardCatalog.filter((product) => !product.requiresApplication).map((product) => product.slug), ["riven-esencial"]);
  assert.equal(cardCatalog.filter((product) => product.type === "debit" && product.requiresApplication).length, 1);
  assert.ok(cardCatalog.filter((product) => product.type === "credit").every((product) => product.requiresApplication));
  assert.ok(cardCatalog.every((product) => product.isActive && !product.inviteOnly));
});

test("Violeta es de nivel alto y Black ocupa el nivel máximo", () => {
  const ranked = [...cardCatalog].sort((a, b) => a.tier - b.tier);
  assert.equal(ranked.at(-2)?.slug, "riven-violeta");
  assert.equal(ranked.at(-1)?.slug, "riven-black");
  assert.ok(ranked.filter((product) => product.type === "debit").every((product) => product.defaultLimitCents === null));
  assert.ok(ranked.filter((product) => product.type === "credit").every((product) => Number.isSafeInteger(product.defaultLimitCents) && product.defaultLimitCents! > 0));
});
