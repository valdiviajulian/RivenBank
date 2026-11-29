import { CircleCheck, Clock3, SlidersHorizontal, XCircle } from "lucide-react";
import type { CardApplicationSummary } from "../types";
import styles from "./CardApplicationList.module.css";
import Link from "next/link";

const statuses = {
  pending: { label: "Pendiente", icon: Clock3 },
  approved: { label: "Aprobada", icon: CircleCheck },
  rejected: { label: "Rechazada", icon: XCircle },
} satisfies Record<
  CardApplicationSummary["status"],
  { label: string; icon: typeof Clock3 }
>;

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

export default function CardApplicationList({
  applications,
}: {
  applications: CardApplicationSummary[];
}) {
  return (
    <ul className={styles.list} aria-label="Solicitudes de tarjeta">
      {applications.map((application) => {
        const status = statuses[application.status];
        const StatusIcon = status.icon;

        return (
          <li key={application.id} data-reveal>
            <article
              className={`surface ${styles.row}`}
              aria-labelledby={`application-${application.id}`}
            >
              <div className={styles.content}>
                <div className={styles.heading}>
                  <h2 id={`application-${application.id}`}>
                    {application.applicantName}
                  </h2>
                  <span
                    className={`${styles.status} ${styles[application.status]}`}
                  >
                    <StatusIcon aria-hidden="true" />
                    {status.label}
                  </span>
                </div>
                <p className={styles.email}>{application.applicantEmail}</p>
                <dl className={styles.facts}>
                  <div>
                    <dt>Tarjeta solicitada</dt>
                    <dd>
                      {application.productName}
                      <span className={styles.productType}>
                        {" · "}
                        {application.productType === "credit"
                          ? "Crédito"
                          : "Débito"}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Fecha de solicitud</dt>
                    <dd>
                      <time dateTime={application.createdAt.toISOString()}>
                        {dateFormatter.format(application.createdAt)}
                      </time>
                    </dd>
                  </div>
                </dl>
              </div>
              <Link
                href={`/dashboard/admin/card-applications/${application.id}`}
                className={`button button-secondary ${styles.manageButton}`}
                aria-label={`Administrar solicitud de ${application.applicantName} para ${application.productName}`}
              >
                Administrar
                <SlidersHorizontal aria-hidden="true" />
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
