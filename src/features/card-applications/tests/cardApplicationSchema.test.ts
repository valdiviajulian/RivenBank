import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormControl } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CardApplicationSchema, type CardApplicationFormInput } from "../schemas/cardApplicationSchema";

const valid: CardApplicationFormInput = {
  productId: "b854e8c8-2ab5-43b7-9c60-c7534b9e36da",
  requirementsAccepted: true,
  confirmationAccepted: true,
};

test("exige un producto válido y ambas confirmaciones explícitas", () => {
  assert.equal(CardApplicationSchema.safeParse(valid).success, true);
  for (const productId of ["", "riven-black", "no-es-un-uuid"]) {
    assert.equal(CardApplicationSchema.safeParse({ ...valid, productId }).success, false);
  }
  for (const field of ["requirementsAccepted", "confirmationAccepted"]) {
    for (const value of [false, undefined, "true", 1]) {
      assert.equal(CardApplicationSchema.safeParse({ ...valid, [field]: value }).success, false);
    }
  }
});

test("el formulario no acepta propietario, estado ni condiciones financieras del cliente", () => {
  for (const field of ["userId", "status", "approvedLimitCents", "reviewedBy", "annualFeeCents"]) {
    assert.equal(CardApplicationSchema.safeParse({ ...valid, [field]: "manipulado" }).success, false);
  }
});

test("los pasos validan sus campos y la confirmación final exige todo el formulario", async () => {
  const form = createFormControl<CardApplicationFormInput>({
    resolver: zodResolver(CardApplicationSchema), mode: "all", shouldUnregister: false,
    defaultValues: { productId: "", requirementsAccepted: false, confirmationAccepted: false },
  });
  const unsubscribe = form.subscribe({ formState: { values: true, errors: true }, callback: () => {} });
  try {
    assert.equal(await form.trigger("productId"), false);
    form.setValue("productId", valid.productId);
    assert.equal(await form.trigger("productId"), true);
    assert.equal(await form.trigger("requirementsAccepted"), false);
    form.setValue("requirementsAccepted", true);
    assert.equal(await form.trigger("requirementsAccepted"), true);
    let draft: CardApplicationFormInput | null = null;
    await form.handleSubmit((input) => { draft = input; })();
    assert.equal(draft, null);
    form.setValue("confirmationAccepted", true);
    await form.handleSubmit((input) => { draft = input; })();
    assert.deepEqual(draft, valid);
  } finally { unsubscribe(); }
});
