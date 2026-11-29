import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CircleCheck, Clock3, XCircle } from "lucide-react";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/src/db";
import { cardProducts, users } from "@/src/db/schema";
import { cardApplicationService } from "@/src/features/card-applications/services/CardApplicationService";
import CardApplicationReviewForm from "@/src/features/card-applications/components/CardApplicationReviewForm";
import { getServerSession } from "@/src/lib/auth-server";
import { hasRole } from "@/src/features/auth/constants/roles";
import { getDashboardPath } from "@/src/features/auth/constants/dashboard";
import styles from "@/src/features/card-applications/components/CardApplicationReview.module.css";

const statuses = {
  pending: { label: "Pendiente", icon: Clock3 },
  approved: { label: "Aprobada", icon: CircleCheck },
  rejected: { label: "Rechazada", icon: XCircle },
};
const date = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Mexico_City",
});
const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export default async function CardApplicationManage(
  props: PageProps<"/dashboard/admin/card-applications/[id]">,
) {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");
  if (!hasRole(session.user.role, ["admin", "analyst"])) {
    redirect(getDashboardPath(session.user.role));
  }
  const { id } = await props.params;
  if (!z.uuid().safeParse(id).success) notFound();
  const application = await cardApplicationService.findApplicationById(id);
  if (!application) notFound();

  const [[applicant], [product], [reviewer]] = await Promise.all([
    db
      .select({ name: users.name, email: users.email })
      .from(users)
      .where(eq(users.id, application.userId))
      .limit(1),
    db
      .select({
        name: cardProducts.name,
        type: cardProducts.type,
        defaultLimitCents: cardProducts.defaultLimitCents,
      })
      .from(cardProducts)
      .where(eq(cardProducts.id, application.productId))
      .limit(1),
    application.reviewedBy
      ? db
          .select({ name: users.name })
          .from(users)
          .where(eq(users.id, application.reviewedBy))
          .limit(1)
      : Promise.resolve([]),
  ]);
  if (!applicant || !product) notFound();
  const status = statuses[application.status];
  const StatusIcon = status.icon;

  return (
    <div className={styles.root}>
      <Link
        href={
          session.user.role === "admin"
            ? "/dashboard/admin/card-applications"
            : "/dashboard/analista"
        }
        className="back-link"
      >
        <ArrowLeft aria-hidden="true" />
        {session.user.role === "admin"
          ? "Solicitudes de tarjeta"
          : "Panel de análisis"}
      </Link>
      <header className={styles.pageHeading} data-reveal>
        <span className="eyebrow">REVISIÓN DE SOLICITUD</span>
        <h1>Solicitud de {product.name}</h1>
        <p>Consulta la información actual antes de preparar tu decisión.</p>
      </header>
      <div className={styles.layout}>
        <section
          className={`surface ${styles.panel}`}
          aria-labelledby="application-details"
          data-reveal
        >
          <div className={styles.summaryHeading}>
            <h2 id="application-details">Información actual</h2>
            <span className={`${styles.status} ${styles[application.status]}`}>
              <StatusIcon aria-hidden="true" />
              {status.label}
            </span>
          </div>
          <dl className={styles.details}>
            <div>
              <dt>Solicitante</dt>
              <dd>{applicant.name}</dd>
            </div>
            <div>
              <dt>Correo electrónico</dt>
              <dd>{applicant.email}</dd>
            </div>
            <div>
              <dt>Tarjeta solicitada</dt>
              <dd>
                {product.name} ·{" "}
                {product.type === "credit" ? "Crédito" : "Débito"}
              </dd>
            </div>
            <div>
              <dt>Fecha de solicitud</dt>
              <dd>
                <time dateTime={application.createdAt.toISOString()}>
                  {date.format(application.createdAt)}
                </time>
              </dd>
            </div>
            <div>
              <dt>Última actualización</dt>
              <dd>
                <time dateTime={application.updatedAt.toISOString()}>
                  {date.format(application.updatedAt)}
                </time>
              </dd>
            </div>
            <div>
              <dt>Folio</dt>
              <dd className={styles.folio}>{application.id}</dd>
            </div>
          </dl>
          {application.status !== "pending" && (
            <div className={styles.reviewed}>
              <h3>Revisión registrada</h3>
              <dl className={styles.details}>
                <div>
                  <dt>Revisó</dt>
                  <dd>{reviewer?.name ?? "No disponible"}</dd>
                </div>
                <div>
                  <dt>Fecha de revisión</dt>
                  <dd>
                    {application.reviewedAt
                      ? date.format(application.reviewedAt)
                      : "No disponible"}
                  </dd>
                </div>
                {application.approvedLimitCents !== null && (
                  <div>
                    <dt>Límite aprobado</dt>
                    <dd>
                      {money.format(application.approvedLimitCents / 100)}
                    </dd>
                  </div>
                )}
                {application.rejectionReason && (
                  <div>
                    <dt>Motivo del rechazo</dt>
                    <dd className={styles.reason}>
                      {application.rejectionReason}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </section>
        {application.status === "pending" ? (
          <CardApplicationReviewForm
            key={application.id}
            applicationId={application.id}
            productType={product.type}
            defaultLimitCents={product.defaultLimitCents}
            reviewerName={session.user.name}
          />
        ) : (
          <section className={`surface ${styles.panel}`} data-reveal>
            <div className={styles.closed}>
              <StatusIcon aria-hidden="true" />
              <h2>Esta solicitud ya fue revisada.</h2>
              <p>
                La decisión registrada es «{status.label.toLowerCase()}». Puedes
                consultar los detalles de la revisión en la información actual.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
