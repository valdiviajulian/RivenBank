"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft as ArrowLeftIcon, Check as CheckIcon } from "lucide-react";
import {
  Error,
  Form,
  Input,
  Label,
  Submit,
  TextArea,
} from "@/components/forms";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreateCardProductSchema,
  type CreateCardProductFormInput,
} from "../schemas/cardProductSchema";
import { createCardProduct } from "../actions/card-products-actions";
import { sileo } from "sileo";

gsap.registerPlugin(useGSAP);

const steps = ["Producto", "Condiciones", "Acceso", "Revisión"];
const inputClass = "";
const labelClass = "text-sm! font-semibold";
const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

const defaultValues: CreateCardProductFormInput = {
  name: "",
  slug: "",
  type: "debit",
  tier: 1,
  defaultLimitCents: null,
  annualFeeCents: 0,
  cashbackBps: 0,
  inviteOnly: false,
  requiresApplication: false,
  requirements: "",
  isActive: true,
};

const stepFields: (keyof CreateCardProductFormInput)[][] = [
  ["name", "slug", "type", "tier"],
  ["defaultLimitCents", "annualFeeCents", "cashbackBps"],
  ["inviteOnly", "requiresApplication", "requirements"],
  ["isActive"],
];

const formatCents = (value: number | null) =>
  value !== null && Number.isFinite(value) ? money.format(value / 100) : "—";

export default function CardProductForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [slugEdited, setSlugEdited] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power3.out",
          clearProps: "opacity,transform",
        },
      );
    },
    { dependencies: [step], revertOnUpdate: true },
  );
  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting, isValidating },
  } = useForm<CreateCardProductFormInput>({
    // Validate locally while preserving the input expected by the server action.
    resolver: zodResolver(CreateCardProductSchema, undefined, { raw: true }),
    mode: "all",
    reValidateMode: "onChange",
    shouldUnregister: false,
    defaultValues,
  });

  const watchedValues = useWatch({ control });
  const values = { ...defaultValues, ...watchedValues };

  const fieldClass = (field: keyof CreateCardProductFormInput) =>
    `${inputClass} ${errors[field] ? "border-[var(--danger)]! focus:ring-[var(--danger)]/30!" : "border-[var(--line)]! focus:ring-[var(--accent)]/20!"}`;

  const fieldError = (field: keyof CreateCardProductFormInput) =>
    errors[field]?.message ? (
      <div id={`${field}-error`} role="alert">
        <Error>{errors[field].message}</Error>
      </div>
    ) : null;

  const goToStep = (nextStep: number) => {
    setStep(nextStep);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const onSubmit = async (data: CreateCardProductFormInput) => {
    try {
      const { error, success } = await createCardProduct(data);

      if (error) {
        sileo.error({ title: error });
      }

      if (success) {
        sileo.success({ title: success });
        router.push("/dashboard/admin/card-products");
        router.refresh();
      }
    } catch {
      sileo.error({
        title: "No se pudo crear el producto de tarjeta. Intenta de nuevo.",
      });
    }
  };

  const onInvalidSubmit = (
    validationErrors: FieldErrors<CreateCardProductFormInput>,
  ) => {
    const invalidStep = stepFields.findIndex((fields) =>
      fields.some((field) => validationErrors[field]),
    );
    if (invalidStep < 0) return;
    const invalidField = stepFields[invalidStep].find(
      (field) => validationErrors[field],
    );
    goToStep(invalidStep);
    if (invalidField) requestAnimationFrame(() => setFocus(invalidField));
  };

  return (
    <div className="product-editor">
      <Link href="/dashboard/admin/panel" className="back-link">
        <ArrowLeftIcon className="size-4" aria-hidden="true" /> Administración
      </Link>

      <header className="mt-6" data-reveal>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          Catálogo de productos
        </p>
        <h1 className="page-title">Crear un producto de tarjeta.</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Define tu producto de tarjeta, un paso a la vez.
        </p>
      </header>

      <ol
        aria-label="Pasos del formulario"
        className="mt-9 grid grid-cols-4 gap-2 sm:gap-4"
      >
        {steps.map((name, index) => (
          <li key={name} aria-current={step === index ? "step" : undefined}>
            <div className="editor-progress" data-complete={index <= step} />
            <div
              className={`mt-3 flex flex-col items-start gap-1 text-sm sm:flex-row sm:items-center sm:gap-2 sm:text-sm ${index <= step ? "text-[var(--foreground)]" : "text-[var(--muted)]"}`}
            >
              {index < step ? (
                <CheckIcon
                  className="size-4 shrink-0"
                  aria-label="Completado"
                />
              ) : (
                <span className="text-sm">0{index + 1}</span>
              )}
              <span>{name}</span>
            </div>
          </li>
        ))}
      </ol>

      <Form
        noValidate
        aria-busy={isSubmitting || isValidating}
        className="editor-panel"
        onSubmit={async (event) => {
          event.preventDefault();
          if (isSubmitting || isValidating) return;
          if (step === steps.length - 1) {
            await handleSubmit(onSubmit, onInvalidSubmit)();
            return;
          }
          if (step === 2) {
            // Validate the complete card product before showing the review.
            await handleSubmit(() => goToStep(3), onInvalidSubmit)();
            return;
          }
          if (await trigger(stepFields[step], { shouldFocus: true }))
            goToStep(step + 1);
        }}
      >
        <div className="mb-7" aria-live="polite" aria-atomic="true">
          <p className="text-sm text-[var(--muted)]">
            Paso {step + 1} de {steps.length}
          </p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="section-title mt-2 outline-none"
          >
            {
              [
                "Empecemos por lo esencial.",
                "Define las condiciones.",
                "¿Quién puede solicitarlo?",
                "Todo listo para revisar.",
              ][step]
            }
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {
              [
                "Dale un nombre y elige qué tipo de tarjeta ofrecerás.",
                "Establece el límite, la anualidad y el beneficio de cashback.",
                "Configura cómo se accede al producto y qué requisitos se necesitan.",
                "Confirma la información y el estado inicial del producto.",
              ][step]
            }
          </p>
        </div>

        <div ref={contentRef}>
          {step === 0 && (
            <fieldset className="space-y-6">
              <legend className="sr-only">Datos del producto de tarjeta</legend>
              <div className="space-y-2">
                <Label
                  htmlFor="card-product-name"
                  className={labelClass}
                  isInvalid={!!errors.name}
                >
                  Nombre del producto de tarjeta
                </Label>
                <Input
                  id="card-product-name"
                  placeholder="Por ejemplo, Riven Black"
                  required
                  maxLength={120}
                  className={fieldClass("name")}
                  isInvalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  {...register("name", {
                    onChange: (event) => {
                      if (!slugEdited) {
                        const name = event.target.value as string;
                        setValue(
                          "slug",
                          name
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-|-$/g, ""),
                          { shouldValidate: true, shouldDirty: true },
                        );
                      }
                    },
                  })}
                />
                {fieldError("name")}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="card-product-slug"
                  className={labelClass}
                  isInvalid={!!errors.slug}
                >
                  Identificador del producto de tarjeta
                </Label>
                <Input
                  id="card-product-slug"
                  placeholder="riven-black"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  title="Usa letras minúsculas, números y guiones entre palabras."
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={100}
                  className={fieldClass("slug")}
                  isInvalid={!!errors.slug}
                  aria-describedby={`card-product-slug-help${errors.slug ? " slug-error" : ""}`}
                  {...register("slug", { onChange: () => setSlugEdited(true) })}
                />
                <p
                  id="card-product-slug-help"
                  className="text-sm leading-5 text-[var(--muted)]"
                >
                  Se genera a partir del nombre. Puedes editarlo usando
                  minúsculas y guiones.
                </p>
                {fieldError("slug")}
              </div>
              <fieldset
                aria-invalid={!!errors.type}
                aria-describedby={errors.type ? "type-error" : undefined}
              >
                <legend className="mb-3 text-sm font-semibold text-[var(--foreground)]">
                  Tipo de tarjeta
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "debit",
                      label: "Débito",
                      description: "Para una cuenta de débito.",
                    },
                    {
                      value: "credit",
                      label: "Crédito",
                      description: "Para una línea de crédito.",
                    },
                  ].map((option) => (
                    <Label
                      key={option.value}
                      htmlFor={`card-product-type-${option.value}`}
                      className={`flex! cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${values.type === option.value ? "border-[var(--focus-ring)] bg-[var(--accent-soft)]" : "border-[var(--line)] hover:border-[var(--control-hover)]"}`}
                    >
                      <Input
                        id={`card-product-type-${option.value}`}
                        type="radio"
                        value={option.value}
                        className="mt-1 size-4! shrink-0 accent-[var(--accent)] p-0!"
                        isInvalid={!!errors.type}
                        {...register("type")}
                      />
                      <span>
                        <span className="block text-base font-semibold text-[var(--foreground)]">
                          {option.label}
                        </span>
                        <span className="mt-1 block text-sm font-normal text-[var(--muted)]">
                          {option.description}
                        </span>
                      </span>
                    </Label>
                  ))}
                </div>
                {fieldError("type")}
              </fieldset>
              <div className="space-y-2 sm:max-w-48">
                <Label
                  htmlFor="card-product-tier"
                  className={labelClass}
                  isInvalid={!!errors.tier}
                >
                  Nivel del producto de tarjeta
                </Label>
                <Input
                  id="card-product-tier"
                  type="number"
                  min="0"
                  step="1"
                  required
                  className={fieldClass("tier")}
                  isInvalid={!!errors.tier}
                  aria-describedby={errors.tier ? "tier-error" : undefined}
                  {...register("tier", { valueAsNumber: true })}
                />
                {fieldError("tier")}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset className="space-y-6">
              <legend className="sr-only">Condiciones económicas</legend>
              <div className="space-y-2">
                <Label
                  htmlFor="card-product-limit"
                  className={labelClass}
                  isInvalid={!!errors.defaultLimitCents}
                >
                  Límite predeterminado{" "}
                  <span className="font-normal text-[var(--muted)]">
                    · Opcional
                  </span>
                </Label>
                <Input
                  id="card-product-limit"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="Sin límite definido"
                  className={fieldClass("defaultLimitCents")}
                  isInvalid={!!errors.defaultLimitCents}
                  aria-describedby={`card-product-limit-help${errors.defaultLimitCents ? " defaultLimitCents-error" : ""}`}
                  {...register("defaultLimitCents", {
                    setValueAs: (value) =>
                      value === "" || value == null ? null : Number(value),
                  })}
                />
                <p
                  id="card-product-limit-help"
                  className="text-sm leading-5 text-[var(--muted)]"
                >
                  Importe en centavos.{" "}
                  {values.defaultLimitCents === null
                    ? "Déjalo vacío si no aplica."
                    : `Equivale a ${formatCents(values.defaultLimitCents)}.`}
                </p>
                {fieldError("defaultLimitCents")}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="card-product-fee"
                  className={labelClass}
                  isInvalid={!!errors.annualFeeCents}
                >
                  Anualidad
                </Label>
                <Input
                  id="card-product-fee"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  required
                  className={fieldClass("annualFeeCents")}
                  isInvalid={!!errors.annualFeeCents}
                  aria-describedby={`card-product-fee-help${errors.annualFeeCents ? " annualFeeCents-error" : ""}`}
                  {...register("annualFeeCents", { valueAsNumber: true })}
                />
                <p
                  id="card-product-fee-help"
                  className="text-sm leading-5 text-[var(--muted)]"
                >
                  Importe en centavos. {formatCents(values.annualFeeCents)} al
                  año. Usa 0 para un producto sin anualidad.
                </p>
                {fieldError("annualFeeCents")}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="card-product-cashback"
                  className={labelClass}
                  isInvalid={!!errors.cashbackBps}
                >
                  Cashback
                </Label>
                <Input
                  id="card-product-cashback"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  required
                  className={fieldClass("cashbackBps")}
                  isInvalid={!!errors.cashbackBps}
                  aria-describedby={`card-product-cashback-help${errors.cashbackBps ? " cashbackBps-error" : ""}`}
                  {...register("cashbackBps", { valueAsNumber: true })}
                />
                <p
                  id="card-product-cashback-help"
                  className="text-sm leading-5 text-[var(--muted)]"
                >
                  Puntos base: 100 equivale al 1 %. El producto ofrecerá{" "}
                  {Number.isFinite(values.cashbackBps)
                    ? values.cashbackBps / 100
                    : "—"}{" "}
                  % de cashback.
                </p>
                {fieldError("cashbackBps")}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset className="space-y-6">
              <legend className="sr-only">Acceso y requisitos</legend>
              <div className="space-y-3">
                <Label
                  htmlFor="card-product-invitation"
                  className="flex! cursor-pointer items-start gap-4 rounded-xl border border-[var(--line)] p-4"
                >
                  <Input
                    id="card-product-invitation"
                    type="checkbox"
                    className="mt-1 size-4! shrink-0 accent-[var(--accent)] p-0!"
                    isInvalid={!!errors.inviteOnly}
                    aria-describedby={
                      errors.inviteOnly ? "inviteOnly-error" : undefined
                    }
                    {...register("inviteOnly")}
                  />
                  <span>
                    <span className="block text-base font-semibold text-[var(--foreground)]">
                      Solo por invitación
                    </span>
                    <span className="mt-1 block text-sm font-normal leading-5 text-[var(--muted)]">
                      Disponible únicamente para personas que reciban una
                      invitación.
                    </span>
                  </span>
                </Label>
                {fieldError("inviteOnly")}
                <Label
                  htmlFor="card-product-application"
                  className="flex! cursor-pointer items-start gap-4 rounded-xl border border-[var(--line)] p-4"
                >
                  <Input
                    id="card-product-application"
                    type="checkbox"
                    className="mt-1 size-4! shrink-0 accent-[var(--accent)] p-0!"
                    isInvalid={!!errors.requiresApplication}
                    aria-describedby={
                      errors.requiresApplication
                        ? "requiresApplication-error"
                        : undefined
                    }
                    {...register("requiresApplication")}
                  />
                  <span>
                    <span className="block text-base font-semibold text-[var(--foreground)]">
                      Requiere una solicitud
                    </span>
                    <span className="mt-1 block text-sm font-normal leading-5 text-[var(--muted)]">
                      La persona deberá enviar una solicitud para obtener el
                      producto.
                    </span>
                  </span>
                </Label>
                {fieldError("requiresApplication")}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="card-product-requirements"
                  className={labelClass}
                  isInvalid={!!errors.requirements}
                >
                  Requisitos{" "}
                  <span className="font-normal text-[var(--muted)]">
                    · Opcional
                  </span>
                </Label>
                <TextArea
                  id="card-product-requirements"
                  rows={5}
                  placeholder={
                    "Identificación oficial vigente\nComprobante de domicilio\nComprobante de ingresos"
                  }
                  className={`h-auto! resize-y rounded-xl border bg-[var(--surface-subtle)] p-3! text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:ring-2 ${errors.requirements ? "border-[var(--danger)]! focus:ring-[var(--danger)]/30" : "border-[var(--line)]! focus:ring-[var(--accent)]/20"}`}
                  aria-invalid={!!errors.requirements}
                  aria-describedby={`card-product-requirements-help${errors.requirements ? " requirements-error" : ""}`}
                  {...register("requirements")}
                />
                <p
                  id="card-product-requirements-help"
                  className="text-sm text-[var(--muted)]"
                >
                  Escribe un requisito por línea.
                </p>
                {fieldError("requirements")}
              </div>
            </fieldset>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <section className="rounded-xl border border-[var(--line)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    Producto de tarjeta
                  </h3>
                  <button
                    type="button"
                    onClick={() => goToStep(0)}
                    className="text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]"
                    aria-label="Editar datos del producto de tarjeta"
                  >
                    Editar
                  </button>
                </div>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[var(--muted)]">Nombre</dt>
                    <dd className="mt-1 wrap-break-word">{values.name}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Identificador</dt>
                    <dd className="mt-1 break-all">{values.slug}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Tipo</dt>
                    <dd className="mt-1">
                      {values.type === "debit" ? "Débito" : "Crédito"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Nivel</dt>
                    <dd className="mt-1">{values.tier}</dd>
                  </div>
                </dl>
              </section>
              <section className="rounded-xl border border-[var(--line)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    Condiciones
                  </h3>
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]"
                    aria-label="Editar condiciones económicas"
                  >
                    Editar
                  </button>
                </div>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-[var(--muted)]">Límite</dt>
                    <dd className="mt-1">
                      {values.defaultLimitCents === null
                        ? "Sin definir"
                        : formatCents(values.defaultLimitCents)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Anualidad</dt>
                    <dd className="mt-1">
                      {formatCents(values.annualFeeCents)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Cashback</dt>
                    <dd className="mt-1">{values.cashbackBps / 100} %</dd>
                  </div>
                </dl>
              </section>
              <section className="rounded-xl border border-[var(--line)] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    Acceso y requisitos
                  </h3>
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]"
                    aria-label="Editar acceso y requisitos"
                  >
                    Editar
                  </button>
                </div>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[var(--muted)]">Solo por invitación</dt>
                    <dd className="mt-1">{values.inviteOnly ? "Sí" : "No"}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--muted)]">Requiere solicitud</dt>
                    <dd className="mt-1">
                      {values.requiresApplication ? "Sí" : "No"}
                    </dd>
                  </div>
                </dl>
                {values.requirements.trim() ? (
                  <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-[var(--muted)]">
                    {values.requirements
                      .split("\n")
                      .filter((requirement) => requirement.trim())
                      .map((requirement, index) => (
                        <li key={index} className="wrap-break-word">
                          {requirement}
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-[var(--muted)]">
                    Sin requisitos adicionales.
                  </p>
                )}
              </section>
              <Label
                htmlFor="card-product-active"
                className="flex! cursor-pointer items-start gap-4 rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-4"
              >
                <Input
                  id="card-product-active"
                  type="checkbox"
                  className="mt-1 size-4! shrink-0 accent-[var(--accent)] p-0!"
                  isInvalid={!!errors.isActive}
                  aria-describedby={
                    errors.isActive ? "isActive-error" : undefined
                  }
                  {...register("isActive")}
                />
                <span>
                  <span className="block text-base font-semibold text-[var(--foreground)]">
                    Producto de tarjeta activo
                  </span>
                  <span className="mt-1 block text-sm font-normal leading-5 text-[var(--muted)]">
                    Desactívalo si prefieres que el producto no esté disponible
                    inicialmente.
                  </span>
                </span>
              </Label>
              {fieldError("isActive")}
            </div>
          )}
        </div>
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-6">
          <button
            type="button"
            disabled={step === 0 || isSubmitting}
            onClick={() => goToStep(step - 1)}
            className="button button-ghost disabled:invisible"
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" /> Atrás
          </button>
          <Submit
            key={step === 3 ? "create" : "next"}
            value={
              isSubmitting
                ? step === 3
                  ? "Creando..."
                  : "Validando..."
                : step === 3
                  ? "Crear producto de tarjeta"
                  : "Continuar"
            }
            disabled={isSubmitting || isValidating}
            className="w-auto!"
          />
        </div>
      </Form>
    </div>
  );
}
