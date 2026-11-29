import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormControl } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreateCardProductSchema,
  type CreateCardProductFormInput,
  type CreateCardProductInput,
} from "../schemas/cardProductSchema";

const cardProduct: CreateCardProductFormInput = {
  name: "Riven Black", slug: "riven-black", type: "credit", tier: 1,
  defaultLimitCents: null, annualFeeCents: 0, cashbackBps: 150,
  inviteOnly: false, requiresApplication: true, requirements: "", isActive: true,
};

test("normaliza los textos y transforma los requisitos al formato de JSONB", () => {
  const parsed = CreateCardProductSchema.parse({
    ...cardProduct, name: "  Riven Black  ",
    requirements: "  Identificación vigente  \r\n\n  Comprobante de domicilio  ",
  });
  assert.equal(parsed.name, "Riven Black");
  assert.deepEqual(parsed.requirements, ["Identificación vigente", "Comprobante de domicilio"]);
  assert.equal(CreateCardProductSchema.parse(cardProduct).requirements, null);
  assert.equal(parsed.defaultLimitCents, null);
  assert.equal(CreateCardProductSchema.parse({ ...cardProduct, defaultLimitCents: 0 }).defaultLimitCents, 0);
});

test("rechaza campos obligatorios vacíos, tipos incorrectos y campos ajenos al producto", () => {
  for (const patch of [
    { name: "   " }, { slug: "" }, { slug: "Riven Black" }, { slug: "-riven" },
    { type: "virtual" }, { inviteOnly: "false" }, { requiresApplication: 1 },
    { isActive: "true" }, { requirements: "a".repeat(5_001) }, { name: "Riven\0" },
    { requirements: "Requisito\0" }, { id: "not-client-assigned" },
  ]) {
    assert.equal(CreateCardProductSchema.safeParse({ ...cardProduct, ...patch }).success, false);
  }
});

test("los importes y enteros respetan los rangos de JavaScript y PostgreSQL", () => {
  for (const field of ["tier", "defaultLimitCents", "annualFeeCents", "cashbackBps"] as const) {
    for (const value of [-1, 1.5, Number.NaN, Infinity, "", "100"]) {
      assert.equal(CreateCardProductSchema.safeParse({ ...cardProduct, [field]: value }).success, false, `${field}: ${String(value)}`);
    }
  }
  for (const field of ["tier", "cashbackBps"]) {
    assert.equal(CreateCardProductSchema.safeParse({ ...cardProduct, [field]: 2_147_483_648 }).success, false);
  }
  for (const field of ["defaultLimitCents", "annualFeeCents"]) {
    assert.equal(CreateCardProductSchema.safeParse({ ...cardProduct, [field]: Number.MAX_SAFE_INTEGER + 1 }).success, false);
  }
  assert.equal(CreateCardProductSchema.safeParse({ ...cardProduct, annualFeeCents: Number.MAX_SAFE_INTEGER }).success, true);
});

test("React Hook Form valida cambios y blur con mode all sin enviar el formulario", async () => {
  const form = createFormControl<CreateCardProductFormInput, unknown, CreateCardProductInput>({
    defaultValues: cardProduct,
    resolver: zodResolver(CreateCardProductSchema),
    mode: "all",
    shouldUnregister: false,
  });
  const unsubscribe = form.subscribe({ formState: { errors: true, values: true }, callback: () => {} });
  try {
    const name = form.register("name");
    const slug = form.register("slug");
    await name.onChange({ target: { name: "name", value: "  " }, type: "change" });
    assert.equal(form.getFieldState("name").invalid, true);
    await name.onChange({ target: { name: "name", value: "Riven Black" }, type: "change" });
    assert.equal(form.getFieldState("name").invalid, false);
    form.setValue("slug", "slug inválido");
    await slug.onBlur({ target: { name: "slug", value: "slug inválido" }, type: "blur" });
    assert.equal(form.getFieldState("slug").invalid, true);
  } finally { unsubscribe(); }
});

test("la validación de pasos conserva datos al desmontar campos y valida todo antes de revisar", async () => {
  const form = createFormControl<CreateCardProductFormInput, unknown, CreateCardProductInput>({
    defaultValues: cardProduct,
    resolver: zodResolver(CreateCardProductSchema),
    mode: "all",
    shouldUnregister: false,
  });
  const unsubscribe = form.subscribe({ formState: { errors: true, values: true }, callback: () => {} });
  try {
    const name = form.register("name");
    form.register("annualFeeCents");
    form.setValue("name", "Riven Premium");
    name.ref(null);
    assert.equal(form.getValues("name"), "Riven Premium");
    form.setValue("annualFeeCents", -10);
    assert.equal(await form.trigger(["name", "slug", "type", "tier"]), true);
    assert.equal(await form.trigger(["annualFeeCents", "defaultLimitCents", "cashbackBps"]), false);
    const validated: CreateCardProductInput[] = [];
    await form.handleSubmit((data) => { validated.push(data); })();
    assert.equal(validated.length, 0);
    form.setValue("annualFeeCents", 0);
    form.setValue("requirements", "Identificación\nComprobante");
    await form.handleSubmit((data) => { validated.push(data); })();
    assert.deepEqual(validated[0].requirements, ["Identificación", "Comprobante"]);
    assert.equal(form.getValues("requirements"), "Identificación\nComprobante");
  } finally { unsubscribe(); }
});
