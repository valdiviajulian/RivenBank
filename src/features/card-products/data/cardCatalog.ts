import type { InsertCardProduct } from "../types";

// Stable slugs connect each product to its design across the app.
export const cardCatalog = [
  {
    name: "Riven Esencial", slug: "riven-esencial", type: "debit", tier: 1,
    defaultLimitCents: null, annualFeeCents: 0, cashbackBps: 0,
    requiresApplication: false, inviteOnly: false, isActive: true,
    requirements: ["Ser mayor de edad.", "Tener tu identidad verificada y tus datos de contacto actualizados."],
  },
  {
    name: "Riven Verde", slug: "riven-verde", type: "debit", tier: 2,
    defaultLimitCents: null, annualFeeCents: 0, cashbackBps: 0,
    requiresApplication: true, inviteOnly: false, isActive: true,
    requirements: ["Ser mayor de edad y tener tu identidad verificada.", "Presentar un comprobante de domicilio vigente.", "Completar la revisión de tu perfil por un administrador o analista."],
  },
  {
    name: "Riven Cielo", slug: "riven-cielo", type: "credit", tier: 3,
    defaultLimitCents: 1_000_000, annualFeeCents: 0, cashbackBps: 50,
    requiresApplication: true, inviteOnly: false, isActive: true,
    requirements: ["Ser mayor de edad y tener tu identidad verificada.", "Presentar comprobantes de ingresos y domicilio.", "Sujeta a evaluación y autorización del límite de crédito."],
  },
  {
    name: "Riven Azul", slug: "riven-azul", type: "credit", tier: 4,
    defaultLimitCents: 3_000_000, annualFeeCents: 60_000, cashbackBps: 100,
    requiresApplication: true, inviteOnly: false, isActive: true,
    requirements: ["Tener tu identidad verificada y un historial crediticio favorable.", "Presentar comprobantes de ingresos y domicilio.", "Sujeta a evaluación y autorización del límite de crédito."],
  },
  {
    name: "Riven Violeta", slug: "riven-violeta", type: "credit", tier: 5,
    defaultLimitCents: 10_000_000, annualFeeCents: 180_000, cashbackBps: 150,
    requiresApplication: true, inviteOnly: false, isActive: true,
    requirements: ["Tener tu identidad verificada y un historial crediticio favorable.", "Acreditar ingresos y capacidad de pago para una línea de nivel alto.", "Aprobación y límite sujetos a revisión por un administrador o analista."],
  },
  {
    name: "Riven Black", slug: "riven-black", type: "credit", tier: 6,
    defaultLimitCents: 30_000_000, annualFeeCents: 480_000, cashbackBps: 200,
    requiresApplication: true, inviteOnly: false, isActive: true,
    requirements: ["Tener tu identidad verificada y un historial crediticio sólido.", "Acreditar ingresos y capacidad de pago para la línea de mayor nivel.", "Aprobación y límite sujetos a revisión por un administrador o analista."],
  },
] satisfies InsertCardProduct[];
