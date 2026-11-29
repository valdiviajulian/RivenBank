import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormControl } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createCardApplicationReviewSchema,
  type CardApplicationReviewFormInput,
  type CardApplicationReviewInput,
} from "../schemas/cardApplicationReviewSchema";

const applicationId = "b854e8c8-2ab5-43b7-9c60-c7534b9e36da";
const credit = createCardApplicationReviewSchema("credit");
const debit = createCardApplicationReviewSchema("debit");
const approval: CardApplicationReviewFormInput = {
  applicationId,
  status: "approved",
  approvedLimitAmount: "25000.50",
  rejectionReason: "",
};

test("el formulario envía los campos originales para volver a validarlos en el servidor", async () => {
  const form = createFormControl<CardApplicationReviewFormInput>({
    resolver: zodResolver(credit, undefined, { raw: true }),
    defaultValues: approval,
  });
  let submitted: CardApplicationReviewFormInput | undefined;
  await form.handleSubmit((values) => {
    submitted = values;
  })();
  assert.deepEqual(submitted, approval);
  assert.equal(credit.parse(submitted).approvedLimitCents, 2500050);
});

test("convierte pesos a centavos exactos y conserva la decisión explícita", () => {
  for (const [amount, cents] of [
    ["0.01", 1],
    ["10.01", 1001],
    ["25000,50", 2500050],
    [" 25.5 ", 2550],
    ["90071992547409.91", Number.MAX_SAFE_INTEGER],
  ] as const) {
    assert.equal(
      credit.parse({ ...approval, approvedLimitAmount: amount })
        .approvedLimitCents,
      cents,
    );
  }
  assert.equal(credit.parse(approval).rejectionReason, null);
  for (const status of [undefined, "", "pending"]) {
    assert.equal(credit.safeParse({ ...approval, status }).success, false);
  }
});

test("rechaza montos vacíos, no positivos, ambiguos y fuera del entero seguro", () => {
  for (const approvedLimitAmount of [
    "",
    "0",
    "-1",
    "1.001",
    "1,000.00",
    "NaN",
    "Infinity",
    "1e3",
    "90071992547409.92",
    "9".repeat(100),
  ]) {
    assert.equal(
      credit.safeParse({ ...approval, approvedLimitAmount }).success,
      false,
      approvedLimitAmount,
    );
  }
});

test("débito se aprueba sin límite y rechazar exige un motivo sin importe", () => {
  assert.equal(debit.safeParse(approval).success, false);
  assert.equal(
    debit.parse({ ...approval, approvedLimitAmount: "" }).approvedLimitCents,
    null,
  );
  const rejected = {
    ...approval,
    status: "rejected",
    approvedLimitAmount: "",
    rejectionReason: "  Documentación incompleta.  ",
  };
  for (const schema of [credit, debit]) {
    const result = schema.parse(rejected);
    assert.equal(result.rejectionReason, "Documentación incompleta.");
    assert.equal(result.approvedLimitCents, null);
    for (const rejectionReason of [
      "",
      "   ",
      "a".repeat(2001),
      "Motivo\0inválido",
    ]) {
      assert.equal(
        schema.safeParse({ ...rejected, rejectionReason }).success,
        false,
      );
    }
    assert.equal(
      schema.safeParse({ ...rejected, approvedLimitAmount: "100" }).success,
      false,
    );
  }
  assert.equal(
    credit.safeParse({ ...approval, rejectionReason: "No corresponde" })
      .success,
    false,
  );
});

test("no permite folios inválidos ni campos de auditoría enviados por el formulario", () => {
  assert.equal(
    credit.safeParse({ ...approval, applicationId: "incorrecto" }).success,
    false,
  );
  for (const field of ["reviewedBy", "reviewedAt", "userId", "productType"]) {
    assert.equal(
      credit.safeParse({ ...approval, [field]: "extra" }).success,
      false,
    );
  }
});

test("el resolver valida un borrador local sin decisión inicial y permite cambiar de rama", async () => {
  const form = createFormControl<
    CardApplicationReviewFormInput,
    unknown,
    CardApplicationReviewInput
  >({
    resolver: zodResolver(credit),
    defaultValues: {
      applicationId,
      approvedLimitAmount: "",
      rejectionReason: "",
    },
  });
  const unsubscribe = form.subscribe({
    formState: { values: true, errors: true },
    callback: () => {},
  });
  try {
    let draft: CardApplicationReviewInput | null = null;
    await form.handleSubmit((values) => {
      draft = values;
    })();
    assert.equal(draft, null);
    form.setValue("status", "approved");
    assert.equal(await form.trigger(), false);
    form.setValue("approvedLimitAmount", "100.01");
    await form.handleSubmit((values) => {
      draft = values;
    })();
    assert.deepEqual(draft, {
      applicationId,
      status: "approved",
      approvedLimitCents: 10001,
      rejectionReason: null,
    });
    form.setValue("status", "rejected");
    form.setValue("approvedLimitAmount", "");
    assert.equal(await form.trigger(), false);
    form.setValue("rejectionReason", "Falta documentación.");
    await form.handleSubmit((values) => {
      draft = values;
    })();
    assert.deepEqual(draft, {
      applicationId,
      status: "rejected",
      approvedLimitCents: null,
      rejectionReason: "Falta documentación.",
    });
  } finally {
    unsubscribe();
  }
});
