"use client";

import { useRef, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  Check as CheckIcon,
  CircleCheck as CheckCircleIcon,
} from "lucide-react";
import {
  Error as FormError,
  Form,
  Input,
  Label,
  Submit,
} from "@/components/forms";
import { applicationCardAction } from "../actions/card-application-actions";
import { CardApplicationSchema } from "../schemas/cardApplicationSchema";
import type {
  AvailableCardProduct,
  CardApplicationFormInput,
  CardApplicationInput,
} from "../types";
import styles from "./CardApplicationFlow.module.css";
import { CardSwatch } from "../../cards/components/CardFace";

gsap.registerPlugin(useGSAP);

type Props = {
  products: AvailableCardProduct[];
  onProductChange: (product: AvailableCardProduct) => void;
  onClose: () => void;
};

const stepNames = ["Tu tarjeta", "Condiciones", "Revisión"];
const stepFields: (keyof CardApplicationFormInput)[][] = [
  ["productId"],
  ["requirementsAccepted"],
  ["confirmationAccepted"],
];
const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 2,
});
const percentage = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CardApplicationForm({
  products,
  onProductChange,
  onClose,
}: Props) {
  const [step, setStep] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const directionRef = useRef(1);
  const movingRef = useRef(false);
  const submittingRef = useRef(false);

  const {
    register,
    control,
    handleSubmit,
    trigger,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<CardApplicationFormInput>({
    resolver: zodResolver(CardApplicationSchema),
    mode: "all",
    shouldUnregister: false,
    defaultValues: {
      productId: "",
      requirementsAccepted: false,
      confirmationAccepted: false,
    },
  });

  const productId = useWatch({ control, name: "productId" });
  const selected = products.find((product) => product.id === productId);
  const busy = transitioning || isSubmitting;
  const { contextSafe } = useGSAP({ scope: rootRef });

  useGSAP(
    () => {
      const reduced = reducedMotion();
      const timeline = gsap.timeline({
        onComplete: () => {
          movingRef.current = false;
          setTransitioning(false);
          headingRef.current?.focus({ preventScroll: true });
        },
      });
      timeline.fromTo(
        contentRef.current,
        { autoAlpha: 0, x: reduced ? 0 : directionRef.current * 26 },
        {
          autoAlpha: 1,
          x: 0,
          duration: reduced ? 0 : 0.46,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
      const items = contentRef.current?.querySelectorAll("[data-step-item]");
      if (items?.length)
        timeline.fromTo(
          items,
          { autoAlpha: 0, y: reduced ? 0 : 12 },
          {
            autoAlpha: 1,
            y: 0,
            stagger: reduced ? 0 : 0.045,
            duration: reduced ? 0 : 0.38,
            ease: "power2.out",
            clearProps: "transform",
          },
          0.03,
        );
      gsap.to(progressRef.current, {
        scaleX: (Math.min(step, 2) + 1) / 3,
        duration: reduced ? 0 : 0.55,
        ease: "power3.inOut",
      });
    },
    { scope: rootRef, dependencies: [step] },
  );

  const changeStep = (next: number) =>
    contextSafe(() => {
      if (movingRef.current || next === step) return;
      movingRef.current = true;
      setSubmissionError("");
      setTransitioning(true);
      directionRef.current = next > step ? 1 : -1;
      gsap.to(contentRef.current, {
        autoAlpha: 0,
        x: reducedMotion() ? 0 : -directionRef.current * 18,
        duration: reducedMotion() ? 0 : 0.17,
        ease: "power2.in",
        onComplete: () => setStep(next),
      });
    })();

  const handleInvalid = (
    validationErrors: FieldErrors<CardApplicationFormInput>,
  ) => {
    const invalidStep = stepFields.findIndex((fields) =>
      fields.some((field) => validationErrors[field]),
    );
    if (invalidStep < 0) return;
    if (invalidStep !== step) changeStep(invalidStep);
    else {
      const field = stepFields[invalidStep].find(
        (name) => validationErrors[name],
      );
      if (field) setFocus(field);
    }
  };

  const confirmSelection = async (input: CardApplicationInput) => {
    setSubmissionError("");
    try {
      const result = await applicationCardAction(input);
      if (result.error) {
        setSubmissionError(result.error);
        return;
      }

      setSuccessMessage(result.success);
      changeStep(3);
    } catch {
      setSubmissionError(
        "No pudimos completar la operación. Intenta de nuevo.",
      );
    }
  };

  return (
    <div ref={rootRef} className={styles.formRoot}>
      <nav aria-label="Pasos de la solicitud" className={styles.steps}>
        {stepNames.map((name, index) => (
          <span
            key={name}
            aria-current={step === index ? "step" : undefined}
            className={index <= step ? styles.currentStep : ""}
          >
            <span className={styles.stepNumber}>
              {index < step ? (
                <CheckIcon aria-hidden="true" />
              ) : (
                `0${index + 1}`
              )}
            </span>
            {name}
          </span>
        ))}
      </nav>
      <div className={styles.progressTrack} aria-hidden="true">
        <span ref={progressRef} />
      </div>
      <Form
        noValidate
        aria-busy={busy}
        className={styles.form}
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy || movingRef.current || submittingRef.current || step === 3)
            return;
          if (step === 2) {
            submittingRef.current = true;
            try {
              await handleSubmit(confirmSelection, handleInvalid)();
            } finally {
              submittingRef.current = false;
            }
          } else if (await trigger(stepFields[step], { shouldFocus: true })) {
            changeStep(step + 1);
          }
        }}
      >
        <div ref={contentRef} className={styles.stepContent}>
          <header className={styles.stepHeading}>
            <p className={styles.eyebrow}>
              {step === 3 ? "CONFIRMACIÓN" : `PASO 0${step + 1} / 03`}
            </p>
            <h3 ref={headingRef} tabIndex={-1}>
              {
                [
                  "Encuentra la tuya.",
                  "Todo sobre tu tarjeta.",
                  "Una última mirada.",
                  successMessage,
                ][step]
              }
            </h3>
            {step < 3 && (
              <p>
                {
                  [
                    "Elige la tarjeta que quieres llevar contigo.",
                    "Conoce los detalles antes de continuar.",
                    "Revisa tu elección. Puedes volver y cambiarla.",
                  ][step]
                }
              </p>
            )}
          </header>

          {step === 0 && (
            <fieldset
              className={styles.productList}
              aria-describedby={
                errors.productId ? "application-product-error" : undefined
              }
            >
              <legend className={styles.srOnly}>Tarjetas disponibles</legend>
              {products.map((product) => (
                <Label
                  key={product.id}
                  htmlFor={`apply-${product.id}`}
                  data-step-item
                  className={`${styles.productOption} ${productId === product.id ? styles.selectedProduct : ""}`}
                >
                  <Input
                    id={`apply-${product.id}`}
                    type="radio"
                    value={product.id}
                    className={styles.radio}
                    isInvalid={!!errors.productId}
                    {...register("productId", {
                      onChange: (event) => {
                        setValue("requirementsAccepted", false);
                        setValue("confirmationAccepted", false);
                        const nextProduct = products.find(
                          (item) => item.id === event.target.value,
                        );
                        if (nextProduct) onProductChange(nextProduct);
                      },
                    })}
                  />
                  <CardSwatch slug={product.slug} />
                  <span className={styles.productOptionBody}>
                    <span className={styles.optionTitle}>{product.name}</span>
                    <span className={styles.optionSubtitle}>
                      {product.type === "credit" ? "Crédito" : "Débito"}{" "}
                      <span aria-hidden="true">·</span>{" "}
                      {product.annualFeeCents === 0
                        ? "Sin anualidad"
                        : `${money.format(product.annualFeeCents / 100)} de anualidad`}
                    </span>
                  </span>
                  <span className={styles.applicationTag}>
                    {product.requiresApplication ? "Por solicitud" : "Directa"}
                  </span>
                  <span className={styles.selectionCircle} aria-hidden="true">
                    {productId === product.id && <CheckIcon />}
                  </span>
                </Label>
              ))}
              {errors.productId && (
                <div id="application-product-error">
                  <FormError>{errors.productId.message}</FormError>
                </div>
              )}
            </fieldset>
          )}

          {step === 1 && selected && (
            <div className={styles.conditions}>
              <dl className={styles.facts} data-step-item>
                <div>
                  <dt>Anualidad</dt>
                  <dd>
                    {selected.annualFeeCents === 0
                      ? "Sin costo"
                      : money.format(selected.annualFeeCents / 100)}
                  </dd>
                </div>
                <div>
                  <dt>Cashback</dt>
                  <dd>{percentage.format(selected.cashbackBps / 100)}%</dd>
                </div>
                <div>
                  <dt>Tipo de tarjeta</dt>
                  <dd>{selected.type === "credit" ? "Crédito" : "Débito"}</dd>
                </div>
                <div>
                  <dt>Solicitud</dt>
                  <dd>
                    {selected.requiresApplication
                      ? "Sujeta a revisión"
                      : "Emisión directa"}
                  </dd>
                </div>
              </dl>
              <div className={styles.requirements} data-step-item>
                <h4>Antes de solicitarla</h4>
                {selected.requirements.length > 0 ? (
                  <ul>
                    {selected.requirements.map((requirement, index) => (
                      <li key={`${index}-${requirement}`}>
                        <CheckIcon aria-hidden="true" />
                        <span>{requirement}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>
                    Este producto no tiene requisitos adicionales publicados.
                  </p>
                )}
                <p className={styles.disclaimer}>
                  La selección de una tarjeta no garantiza su aprobación,
                  emisión ni un límite de crédito.
                </p>
              </div>
              <Label
                htmlFor="application-requirements"
                className={styles.checkboxLabel}
                data-step-item
              >
                <Input
                  id="application-requirements"
                  type="checkbox"
                  className={styles.checkbox}
                  isInvalid={!!errors.requirementsAccepted}
                  aria-describedby={
                    errors.requirementsAccepted
                      ? "application-requirements-error"
                      : undefined
                  }
                  {...register("requirementsAccepted")}
                />
                <span>
                  He revisado las condiciones y los requisitos de esta tarjeta.
                </span>
              </Label>
              {errors.requirementsAccepted && (
                <div id="application-requirements-error">
                  <FormError>{errors.requirementsAccepted.message}</FormError>
                </div>
              )}
            </div>
          )}

          {step === 2 && selected && (
            <div className={styles.review}>
              <div className={styles.reviewProduct} data-step-item>
                <span>
                  <span className={styles.eyebrow}>TU ELECCIÓN</span>
                  <strong>{selected.name}</strong>
                  <span>
                    {selected.type === "credit"
                      ? "Tarjeta de crédito"
                      : "Tarjeta de débito"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => changeStep(0)}
                  disabled={busy}
                  className={styles.textButton}
                >
                  Cambiar
                </button>
              </div>
              <dl className={styles.reviewFacts} data-step-item>
                <div>
                  <dt>Anualidad</dt>
                  <dd>{money.format(selected.annualFeeCents / 100)}</dd>
                </div>
                <div>
                  <dt>Cashback</dt>
                  <dd>{percentage.format(selected.cashbackBps / 100)}%</dd>
                </div>
                <div>
                  <dt>Condiciones y requisitos</dt>
                  <dd className={styles.confirmed}>
                    <CheckIcon aria-hidden="true" /> Revisados
                  </dd>
                </div>
              </dl>
              <Label
                htmlFor="application-confirmation"
                className={styles.checkboxLabel}
                data-step-item
              >
                <Input
                  id="application-confirmation"
                  type="checkbox"
                  className={styles.checkbox}
                  isInvalid={!!errors.confirmationAccepted}
                  aria-describedby={
                    errors.confirmationAccepted
                      ? "application-confirmation-error"
                      : undefined
                  }
                  {...register("confirmationAccepted")}
                />
                <span>
                  Confirmo que esta es la tarjeta que quiero solicitar.
                </span>
              </Label>
              {errors.confirmationAccepted && (
                <div id="application-confirmation-error">
                  <FormError>{errors.confirmationAccepted.message}</FormError>
                </div>
              )}
              {submissionError && <FormError>{submissionError}</FormError>}
            </div>
          )}

          {step === 3 && selected && (
            <div className={styles.successState} data-step-item>
              <span className={styles.successIcon}>
                <CheckCircleIcon aria-hidden="true" />
              </span>
              <p>
                <strong>{selected.name}</strong>
              </p>
            </div>
          )}
        </div>

        <footer className={styles.formFooter}>
          {step === 3 ? (
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className={styles.primaryButton}
            >
              Volver a mi espacio <ArrowRightIcon aria-hidden="true" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => (step === 0 ? onClose() : changeStep(step - 1))}
                disabled={busy}
                className={styles.backButton}
              >
                <ArrowLeftIcon aria-hidden="true" />
                {step === 0 ? "Cancelar" : "Atrás"}
              </button>
              <div className={styles.submitWrap}>
                <Submit
                  value={
                    isSubmitting
                      ? "Procesando…"
                      : step === 2
                        ? selected?.requiresApplication
                          ? "Enviar solicitud"
                          : "Confirmar emisión"
                        : "Continuar"
                  }
                  disabled={busy}
                  className={styles.submitButton}
                />
                <ArrowRightIcon aria-hidden="true" />
              </div>
            </>
          )}
        </footer>
      </Form>
    </div>
  );
}
