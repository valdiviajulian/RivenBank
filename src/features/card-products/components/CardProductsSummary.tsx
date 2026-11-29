import { CreditCard } from "lucide-react";
import AdminSummaryCard from "@/src/shared/components/ui/AdminSummaryCard";
export default function CardProductsSummary({ count }: { count: number }) {
  return (
    <AdminSummaryCard
      icon={CreditCard}
      title="Productos de tarjeta"
      description="Consulta las tarjetas, sus condiciones y requisitos."
      value={count}
      valueLabel={count === 1 ? "producto" : "productos"}
      manageHref="/dashboard/admin/card-products"
      manageLabel="Ver catálogo"
    />
  );
}
