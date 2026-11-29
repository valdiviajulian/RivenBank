import { z } from "zod";

export const CardApplicationSchema = z.strictObject({
  productId: z.uuid({ error: "Selecciona una tarjeta para continuar." }),
  requirementsAccepted: z.boolean().refine((value) => value, {
    error: "Confirma que revisaste las condiciones y los requisitos.",
  }),
  confirmationAccepted: z.boolean().refine((value) => value, {
    error: "Confirma que deseas solicitar esta tarjeta.",
  }),
});

export type CardApplicationFormInput = z.input<typeof CardApplicationSchema>;
export type CardApplicationInput = z.output<typeof CardApplicationSchema>;
