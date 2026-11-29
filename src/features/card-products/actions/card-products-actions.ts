"use server";

import { requireRole } from "@/src/lib/auth-server";
import {
  CreateCardProductFormInput,
  CreateCardProductSchema,
} from "../schemas/cardProductSchema";
import { cardProductService } from "../services/CardProductService";

export async function createCardProduct(input: CreateCardProductFormInput) {
  const data = CreateCardProductSchema.safeParse(input);

  if (!data.success) {
    return {
      error: "Hubo un error.",
      success: "",
    };
  }

  const { session, user } = await requireRole(["admin"]);

  if (!session) {
    return {
      error: "Hubo un error.",
      success: "",
    };
  }

  await cardProductService.createCardProduct(data.data, user.id);

  return {
    error: "",
    success: "Tarjeta creada correctamente.",
  };
}
