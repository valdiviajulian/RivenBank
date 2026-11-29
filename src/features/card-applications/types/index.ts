import type { AvailableCardProduct } from "../../card-products/types";
import type { cardApplications, cardProducts, users } from "@/src/db/schema";

export type {
  CardApplicationFormInput,
  CardApplicationInput,
} from "../schemas/cardApplicationSchema";

export type { AvailableCardProduct } from "../../card-products/types";

export type CardApplicationCatalogResult =
  | { success: true; products: AvailableCardProduct[] }
  | { success: false; error: string };

export type CardApplicationInsert = typeof cardApplications.$inferInsert;
export type CardApplicationSelect = typeof cardApplications.$inferSelect;
export type CardApplicationSummary = Pick<
  CardApplicationSelect,
  "id" | "status" | "createdAt"
> & {
  applicantName: (typeof users.$inferSelect)["name"];
  applicantEmail: (typeof users.$inferSelect)["email"];
  productName: (typeof cardProducts.$inferSelect)["name"];
  productType: (typeof cardProducts.$inferSelect)["type"];
};
