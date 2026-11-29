"use server";

import { requireRole } from "@/src/lib/auth-server";
import { revalidatePath } from "next/cache";
import { BANKING_ROLES } from "../../auth/constants/dashboard";
import { cardProductService } from "../../card-products/services/CardProductService";
import type {
  CardApplicationCatalogResult,
  CardApplicationFormInput,
} from "../types";
import { CardApplicationSchema } from "../schemas/cardApplicationSchema";
import { cardApplicationService } from "../services/CardApplicationService";
import {
  type CardApplicationReviewFormInput,
  ReviewFields,
} from "../schemas/cardApplicationReviewSchema";

export async function getAvailableCardProducts(): Promise<CardApplicationCatalogResult> {
  try {
    await requireRole(BANKING_ROLES);
    const products = await cardProductService.getAvailableCardProducts();
    return { success: true, products };
  } catch {
    return {
      success: false,
      error:
        "No pudimos cargar las tarjetas. Comprueba tu conexión y tu sesión e intenta de nuevo.",
    };
  }
}

export async function applicationCardAction(input: CardApplicationFormInput) {
  const data = CardApplicationSchema.safeParse(input);

  if (!data.success) {
    return {
      error: "Hubo un error.",
      success: "",
    };
  }

  const { user } = await requireRole(BANKING_ROLES);

  const result = await cardApplicationService.requestCard(
    data.data.productId,
    user,
  );

  switch (result) {
    case "unavailable":
      return { error: "Esta tarjeta no está disponible.", success: "" };
    case "application_pending":
      return {
        error: "Ya tienes una solicitud pendiente para esta tarjeta.",
        success: "",
      };
    case "card_exists":
      return {
        error: "Ya tienes una tarjeta activa o congelada de este producto.",
        success: "",
      };
    case "application_created":
      return { error: "", success: "Solicitud creada correctamente." };
    case "card_issued":
      return { error: "", success: "Tarjeta emitida correctamente." };
  }
}

export async function reviewApplication(input: CardApplicationReviewFormInput) {
  const { user } = await requireRole(["admin", "analyst"]);
  const data = ReviewFields.safeParse(input);

  if (!data.success) {
    return {
      error: "Revisa los campos de la solicitud.",
      success: "",
    };
  }

  const result = await cardApplicationService.reviewApplication(
    data.data.applicationId,
    data.data,
    user.id,
  );
  switch (result) {
    case "not_found":
      return { error: "La solicitud no existe.", success: "" };
    case "already_reviewed":
      return { error: "Esta solicitud ya fue revisada.", success: "" };
    case "invalid":
      return {
        error: "Revisa el límite aprobado o el motivo de rechazo.",
        success: "",
      };
    case "unavailable":
      return {
        error: "El producto ya no está disponible para emitir tarjetas.",
        success: "",
      };
    case "card_exists":
      return {
        error: "El usuario ya tiene una tarjeta activa o congelada de este producto.",
        success: "",
      };
  }

  revalidatePath("/dashboard/admin/card-applications");
  revalidatePath(`/dashboard/admin/card-applications/${data.data.applicationId}`);
  revalidatePath("/dashboard/banca");

  return {
    error: "",
    success:
      result === "approved"
        ? "Solicitud aprobada y tarjeta emitida correctamente."
        : "Solicitud rechazada correctamente.",
  };
}
