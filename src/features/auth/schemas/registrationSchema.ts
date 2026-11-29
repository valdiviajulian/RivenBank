import { z } from "zod";

const curpPattern =
  /^[A-Z][AEIOUX][A-Z]{2}\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])[HM](?:AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$/;

function hasValidCurpDate(curp: string) {
  const year = Number(curp.slice(4, 6)) + (/\d/.test(curp[16]) ? 1900 : 2000);
  const month = Number(curp.slice(6, 8));
  const day = Number(curp.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getTime() <= Date.now()
  );
}

function hasValidCurpChecksum(curp: string) {
  const alphabet = "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  const sum = [...curp.slice(0, 17)].reduce(
    (total, character, index) => total + alphabet.indexOf(character) * (18 - index),
    0,
  );

  return (10 - (sum % 10)) % 10 === Number(curp[17]);
}

export const PhoneNumberSchema = z
  .string()
  .trim()
  .max(30, { error: "El número de celular es demasiado largo" })
  .refine(
    (value) => {
      const digits = value.replace(/\D/g, "");
      const pattern = value.startsWith("+")
        ? /^52[2-9]\d{9}$/
        : /^(?:52)?[2-9]\d{9}$/;
      return /^\+?[\d ()-]+$/.test(value) && pattern.test(digits);
    },
    { error: "Ingresa un celular de México de 10 dígitos, con lada +52 opcional" },
  )
  .transform((value) => `+52${value.replace(/\D/g, "").slice(-10)}`);

export const CurpSchema = z
  .string()
  .trim()
  .toUpperCase()
  .length(18, { error: "La CURP debe tener 18 caracteres" })
  .refine(
    (value) =>
      curpPattern.test(value) &&
      hasValidCurpDate(value) &&
      hasValidCurpChecksum(value),
    { error: "Ingresa una CURP con formato, fecha y dígito verificador válidos" },
  );

export const AddressSchema = z
  .string()
  .trim()
  .min(10, { error: "Ingresa tu dirección completa (al menos 10 caracteres)" })
  .max(500, { error: "La dirección no puede exceder 500 caracteres" })
  .refine((value) => !/\p{Cc}/u.test(value), {
    error: "La dirección contiene caracteres no válidos",
  });

export const RegistrationProfileSchema = z.object({
  phoneNumber: PhoneNumberSchema,
  curp: CurpSchema,
  address: AddressSchema,
});

export type RegistrationProfileInput = z.input<typeof RegistrationProfileSchema>;
export type RegistrationProfile = z.output<typeof RegistrationProfileSchema>;
