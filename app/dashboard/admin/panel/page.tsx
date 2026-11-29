import { ClipboardCheck, CreditCard, ScrollText, Users } from "lucide-react";
import AdminSummaryCard from "@/src/shared/components/ui/AdminSummaryCard";
import { cardProductService } from "@/src/features/card-products/services/CardProductService";
import { requireDashboardRole } from "@/src/lib/auth-server";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cardApplicationService } from "@/src/features/card-applications/services/CardApplicationService";
import { pluralize } from "@/src/shared/utils/string";
export default async function AdminPanel() {
  await requireDashboardRole("admin");
  const productsCount = await cardProductService.getCardProductsCount();
  const applicationsCount = await cardApplicationService.getApplicationsCount();
  return (
    <>
      <header className="page-header" data-reveal>
        <div>
          <span className="eyebrow">ADMINISTRACIÓN</span>
          <h1 className="page-title">Todo en su lugar.</h1>
          <p className="page-description">
            Gestiona el catálogo y consulta las herramientas de tu equipo.
          </p>
        </div>
        <Link href="/dashboard/admin/card-products/create" className="button">
          <Plus aria-hidden="true" />
          Crear producto
        </Link>
      </header>
      <div className="summary-grid">
        <AdminSummaryCard
          icon={CreditCard}
          title="Productos de tarjeta"
          description="Define las tarjetas, sus costos y requisitos para los clientes."
          value={productsCount}
          valueLabel={pluralize("Producto", productsCount)}
          manageHref="/dashboard/admin/card-products"
          manageLabel="Ver catálogo"
        />
        <AdminSummaryCard
          icon={ClipboardCheck}
          title="Solicitudes"
          description="La revisión y aprobación de solicitudes estará disponible aquí."
          value={applicationsCount}
          valueLabel={pluralize("Solicitud", applicationsCount)}
          manageHref="/dashboard/admin/card-applications"
          manageLabel={`Administrar ${pluralize("Solicitud", applicationsCount)}`}
        />
        <AdminSummaryCard
          icon={Users}
          title="Usuarios"
          description="El espacio para consultar clientes y gestionar los roles del equipo."
          comingSoon
        />
        <AdminSummaryCard
          icon={ScrollText}
          title="Auditoría"
          description="El historial de cambios y operaciones importantes de tu equipo."
          comingSoon
        />
      </div>
    </>
  );
}
