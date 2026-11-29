import Link from "next/link";
import type { Route } from "next";
import { ArrowUpRight, Plus, type LucideIcon } from "lucide-react";
type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  value?: number;
  valueLabel?: string;
  manageHref?: Route;
  manageLabel?: string;
  createHref?: Route;
  createLabel?: string;
  comingSoon?: boolean;
};
export default function AdminSummaryCard({
  icon: Icon,
  title,
  description,
  value,
  valueLabel,
  manageHref,
  manageLabel = "Administrar",
  createHref,
  createLabel,
  comingSoon = false,
}: Props) {
  return (
    <section className="surface summary-card" data-reveal>
      <div>
        <div className="flex items-center justify-between gap-4">
          <span className="icon-tile">
            <Icon aria-hidden="true" />
          </span>
          {comingSoon && (
            <span className="badge badge-neutral">Próximamente</span>
          )}
        </div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div>
        {value !== undefined && (
          <div className="summary-value">
            {value}
            <span>{valueLabel}</span>
          </div>
        )}
        {!comingSoon && manageHref && (
          <div className="flex flex-wrap gap-2 mt-5">
            <Link href={manageHref} className="button button-secondary">
              {manageLabel}
              <ArrowUpRight aria-hidden="true" />
            </Link>
            {createHref && (
              <Link href={createHref} className="button button-ghost">
                <Plus aria-hidden="true" />
                {createLabel || "Crear producto"}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
