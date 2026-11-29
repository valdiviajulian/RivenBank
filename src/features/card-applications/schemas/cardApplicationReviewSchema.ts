import { z } from "zod";

export const ReviewFields = z.strictObject({
  applicationId: z.uuid({ error: "La solicitud no es válida." }),
  status: z.enum(["approved", "rejected"], {
    error: "Selecciona aprobar o rechazar la solicitud.",
  }),
  approvedLimitAmount: z
    .string()
    .trim()
    .max(30, "El límite es demasiado grande."),
  rejectionReason: z
    .string()
    .trim()
    .max(2_000, "Usa un máximo de 2000 caracteres.")
    .refine((value) => !value.includes("\0"), {
      error: "El motivo contiene caracteres no válidos.",
    }),
});

// Convert decimal pesos to integer cents without floating point rounding.
function parseCents(amount: string): number | null {
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(amount) || amount.length > 30) return null;
  const [whole, decimal = ""] = amount.replace(",", ".").split(".");
  const cents = BigInt(whole) * BigInt(100) + BigInt(decimal.padEnd(2, "0"));
  return cents > BigInt(0) && cents <= BigInt(Number.MAX_SAFE_INTEGER)
    ? Number(cents)
    : null;
}

export function createCardApplicationReviewSchema(
  productType: "credit" | "debit",
) {
  return ReviewFields.superRefine((values, context) => {
    if (values.status === "approved") {
      if (
        productType === "credit" &&
        parseCents(values.approvedLimitAmount) === null
      ) {
        context.addIssue({
          code: "custom",
          path: ["approvedLimitAmount"],
          message:
            "Ingresa un límite mayor a cero, sin separadores de miles y con hasta 2 decimales.",
        });
      }
      if (productType === "debit" && values.approvedLimitAmount !== "") {
        context.addIssue({
          code: "custom",
          path: ["approvedLimitAmount"],
          message: "Las tarjetas de débito no llevan límite de crédito.",
        });
      }
      if (values.rejectionReason !== "") {
        context.addIssue({
          code: "custom",
          path: ["rejectionReason"],
          message: "Una aprobación no lleva motivo de rechazo.",
        });
      }
    } else {
      if (values.rejectionReason.length === 0) {
        context.addIssue({
          code: "custom",
          path: ["rejectionReason"],
          message: "Explica el motivo del rechazo.",
        });
      }
      if (values.approvedLimitAmount !== "") {
        context.addIssue({
          code: "custom",
          path: ["approvedLimitAmount"],
          message: "Una solicitud rechazada no lleva límite aprobado.",
        });
      }
    }
  }).transform((values) => ({
    applicationId: values.applicationId,
    status: values.status,
    approvedLimitCents:
      values.status === "approved" && productType === "credit"
        ? parseCents(values.approvedLimitAmount)
        : null,
    rejectionReason:
      values.status === "rejected" ? values.rejectionReason : null,
  }));
}

export type CardApplicationReviewFormInput = z.input<typeof ReviewFields>;
export type CardApplicationReviewInput = z.output<
  ReturnType<typeof createCardApplicationReviewSchema>
>;
