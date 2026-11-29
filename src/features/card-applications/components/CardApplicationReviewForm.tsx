"use client";

import { useId } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CircleCheck, XCircle } from "lucide-react";
import { Input, Label, TextArea } from "@/components/forms";
import {
  createCardApplicationReviewSchema,
  type CardApplicationReviewFormInput,
} from "../schemas/cardApplicationReviewSchema";
import styles from "./CardApplicationReview.module.css";
import { reviewApplication } from "../actions/card-application-actions";
import { sileo } from "sileo";
import { useRouter } from "next/navigation";

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

type Props = {
  applicationId: string;
  productType: "credit" | "debit";
  defaultLimitCents: number | null;
  reviewerName: string;
};

export default function CardApplicationReviewForm({
  applicationId,
  productType,
  defaultLimitCents,
  reviewerName,
}: Props) {
  const id = useId();
  const router = useRouter();
  const {
    register,
    control,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CardApplicationReviewFormInput>({
    resolver: zodResolver(
      createCardApplicationReviewSchema(productType),
      undefined,
      { raw: true },
    ),
    mode: "onTouched",
    defaultValues: {
      applicationId,
      approvedLimitAmount: "",
      rejectionReason: "",
    },
  });
  const status = useWatch({ control, name: "status" });
  const errorMessage = (field: keyof CardApplicationReviewFormInput) =>
    errors[field] ? (
      <p id={`${id}-${field}-error`} className="ui-error" role="alert">
        {errors[field]?.message}
      </p>
    ) : null;

  const onSubmit = async (data: CardApplicationReviewFormInput) => {
    try {
      const { success, error } = await reviewApplication(data);
      if (error) {
        sileo.error({ title: error });
        return;
      }
      sileo.success({ title: success });
      router.refresh();
    } catch {
      sileo.error({
        title: "No pudimos guardar la revisión. Actualiza la página e intenta de nuevo.",
      });
    }
  };

  return (
    <section
      className={`surface ${styles.panel}`}
      aria-labelledby={`${id}-title`}
      data-reveal
    >
      <header className={styles.panelHeading}>
        <span className="eyebrow">REVISIÓN</span>
        <h2 id={`${id}-title`}>Prepara tu decisión</h2>
        <p>
          Revisa la información y completa los campos de la decisión que
          corresponda.
        </p>
      </header>
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        aria-busy={isSubmitting}
      >
        <input type="hidden" {...register("applicationId")} />
        <fieldset
          className={styles.decisions}
          aria-describedby={errors.status ? `${id}-status-error` : undefined}
        >
          <legend className="ui-label">Decisión</legend>
          {(
            [
              {
                value: "approved",
                label: "Aprobar",
                hint: "Autorizar la solicitud",
                icon: CircleCheck,
              },
              {
                value: "rejected",
                label: "Rechazar",
                hint: "Indicar el motivo",
                icon: XCircle,
              },
            ] as const
          ).map(({ value, label, hint, icon: Icon }) => (
            <label key={value} className={styles.decision}>
              <input
                type="radio"
                value={value}
                required
                aria-describedby={
                  errors.status ? `${id}-status-error` : undefined
                }
                {...register("status", {
                  onChange: () => {
                    setValue("approvedLimitAmount", "");
                    setValue("rejectionReason", "");
                    clearErrors(["approvedLimitAmount", "rejectionReason"]);
                  },
                })}
              />
              <Icon aria-hidden="true" />
              <span>
                <strong>{label}</strong>
                <span>{hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {errorMessage("status")}
        {errorMessage("applicationId")}

        {status && (
          <div key={status} className={styles.conditional}>
            {status === "approved" && productType === "credit" ? (
              <div>
                <Label htmlFor={`${id}-limit`}>Límite aprobado (MXN)</Label>
                <Input
                  id={`${id}-limit`}
                  inputMode="decimal"
                  type="text"
                  placeholder="Ej. 25000.00"
                  autoComplete="off"
                  maxLength={30}
                  isInvalid={Boolean(errors.approvedLimitAmount)}
                  aria-required="true"
                  aria-describedby={`${id}-limit-hint ${errors.approvedLimitAmount ? `${id}-approvedLimitAmount-error` : ""}`}
                  {...register("approvedLimitAmount")}
                />
                <p id={`${id}-limit-hint`} className={styles.hint}>
                  Sin separadores de miles; hasta 2 decimales.
                  {defaultLimitCents !== null &&
                    ` Referencia del producto: ${money.format(defaultLimitCents / 100)}.`}
                </p>
                {errorMessage("approvedLimitAmount")}
              </div>
            ) : status === "rejected" ? (
              <div>
                <Label htmlFor={`${id}-reason`}>Motivo del rechazo</Label>
                <TextArea
                  id={`${id}-reason`}
                  rows={4}
                  maxLength={2_000}
                  placeholder="Describe de forma clara el motivo de tu decisión."
                  aria-required="true"
                  aria-invalid={Boolean(errors.rejectionReason)}
                  aria-describedby={`${id}-reason-hint ${errors.rejectionReason ? `${id}-rejectionReason-error` : ""}`}
                  {...register("rejectionReason")}
                />
                <p id={`${id}-reason-hint`} className={styles.hint}>
                  Hasta 2000 caracteres.
                </p>
                {errorMessage("rejectionReason")}
              </div>
            ) : (
              <p className={styles.hint}>
                Esta tarjeta es de débito y no requiere un límite de crédito.
              </p>
            )}
          </div>
        )}

        <dl className={styles.reviewer}>
          <div>
            <dt>Revisor</dt>
            <dd>{reviewerName}</dd>
          </div>
          <div>
            <dt>Fecha de revisión</dt>
            <dd>Se asignará al guardar</dd>
          </div>
        </dl>
        <footer className={styles.footer}>
          <p>Al aprobar se emitirá la tarjeta con el límite autorizado.</p>
          <button type="submit" className="button" disabled={isSubmitting}>
            <Check aria-hidden="true" />
            {isSubmitting ? "Guardando…" : "Guardar decisión"}
          </button>
        </footer>
      </form>
    </section>
  );
}
