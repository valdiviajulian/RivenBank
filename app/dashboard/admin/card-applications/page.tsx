import { cardApplicationService } from "@/src/features/card-applications/services/CardApplicationService";
import CardApplicationList from "@/src/features/card-applications/components/CardApplicationList";
import { requireDashboardRole } from "@/src/lib/auth-server";
import { ClipboardList } from "lucide-react";

export default async function CardApplicationsPage() {
  await requireDashboardRole("admin");
  const applications = await cardApplicationService.getAllCardApplications();

  return (
    <>
      <header className="page-header" data-reveal>
        <div>
          <span className="eyebrow">ADMINISTRACIÓN</span>
          <h1 className="page-title">Solicitudes de tarjeta</h1>
          <p className="page-description">
            {applications.length === 0
              ? "Consulta las solicitudes de tus clientes y su estado."
              : `${applications.length} ${applications.length === 1 ? "solicitud registrada" : "solicitudes registradas"}. Las pendientes aparecen primero.`}
          </p>
        </div>
      </header>
      {applications.length > 0 ? (
        <CardApplicationList applications={applications} />
      ) : (
        <section className="surface empty-state" data-reveal>
          <span className="icon-tile">
            <ClipboardList aria-hidden="true" />
          </span>
          <h2 className="section-title">Aún no hay solicitudes.</h2>
          <p className="text-muted max-w-md">
            Cuando un cliente solicite una tarjeta que requiera revisión,
            encontrarás aquí su información y estado.
          </p>
        </section>
      )}
    </>
  );
}
