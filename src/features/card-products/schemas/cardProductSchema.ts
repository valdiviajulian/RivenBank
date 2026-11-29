import { z } from "zod";

const nonNegativeInteger = (label: string, maximum: number) => z
  .number({ error: `${label}: ingresa un número válido.` })
  .int({ error: `${label}: usa un número entero.` })
  .min(0, { error: `${label}: el valor no puede ser negativo.` })
  .max(maximum, { error: `${label}: el valor supera el máximo permitido.` });

export const CreateCardProductSchema = z.strictObject({
  name: z.string({ error: "El nombre es obligatorio." }).trim()
    .min(1, { error: "El nombre es obligatorio." })
    .max(120, { error: "El nombre no puede superar 120 caracteres." })
    .refine((value) => !value.includes("\0"), { error: "El nombre contiene caracteres no válidos." }),
  slug: z.string({ error: "El identificador es obligatorio." }).trim()
    .min(1, { error: "El identificador es obligatorio." })
    .max(100, { error: "El identificador no puede superar 100 caracteres." })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Usa minúsculas, números y guiones entre palabras." }),
  type: z.enum(["debit", "credit"], { error: "Selecciona débito o crédito." }),
  tier: nonNegativeInteger("Nivel", 2_147_483_647),
  defaultLimitCents: nonNegativeInteger("Límite predeterminado", Number.MAX_SAFE_INTEGER).nullable(),
  annualFeeCents: nonNegativeInteger("Anualidad", Number.MAX_SAFE_INTEGER),
  cashbackBps: nonNegativeInteger("Cashback", 2_147_483_647),
  inviteOnly: z.boolean({ error: "Indica si el producto es solo por invitación." }),
  requiresApplication: z.boolean({ error: "Indica si el producto requiere una solicitud." }),
  requirements: z.string({ error: "Los requisitos deben ser texto." }).trim()
    .max(5_000, { error: "Los requisitos no pueden superar 5000 caracteres." })
    .refine((value) => !value.includes("\0"), { error: "Los requisitos contienen caracteres no válidos." })
    .transform((value) => {
      const requirements = value.split("\n").map((line) => line.trim()).filter(Boolean);
      return requirements.length ? requirements : null;
    }),
  isActive: z.boolean({ error: "Indica si el producto está activo." }),
});

export type CreateCardProductFormInput = z.input<typeof CreateCardProductSchema>;
export type CreateCardProductInput = z.output<typeof CreateCardProductSchema>;
