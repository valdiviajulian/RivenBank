import { cardProductService } from "@/src/features/card-products/services/CardProductService";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import CardFace from "@/src/features/cards/components/CardFace";
export default async function CardProductView(
  props: PageProps<"/dashboard/admin/card-products/[slug]">,
) {
  const { slug } = await props.params;
  const product = await cardProductService.getCardProductDetails(slug);
  if (!product) notFound();
  const money = (cents: number) =>
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(cents / 100);
  const requirements = Array.isArray(product.requirements)
    ? product.requirements.filter(
        (value): value is string => typeof value === "string",
      )
    : [];
  return (
    <>
      <Link href="/dashboard/admin/card-products" className="back-link">
        <ArrowLeft aria-hidden="true" />
        Volver al catálogo
      </Link>
      <header className="page-header mt-6" data-reveal>
        <div>
          <span className="eyebrow">DETALLE DEL PRODUCTO</span>
          <h1 className="page-title">{product.name}</h1>
          <p className="page-description">
            Tarjeta de {product.type === "credit" ? "crédito" : "débito"} ·
            Nivel {product.tier}
          </p>
        </div>
        <span className={`badge ${product.isActive ? "" : "badge-neutral"}`}>
          {product.isActive ? "Activo" : "Inactivo"}
        </span>
      </header>
      <div className="max-w-sm mb-6" data-reveal aria-hidden="true">
        <CardFace product={product} />
      </div>
      <dl className="detail-grid" data-reveal>
        <div className="surface">
          <dt>Anualidad</dt>
          <dd>{money(product.annualFeeCents)}</dd>
        </div>
        <div className="surface">
          <dt>Cashback</dt>
          <dd>{product.cashbackBps / 100}%</dd>
        </div>
        <div className="surface">
          <dt>Límite por defecto</dt>
          <dd>
            {product.defaultLimitCents === null
              ? "Sin definir"
              : money(product.defaultLimitCents)}
          </dd>
        </div>
      </dl>
      <section className="surface p-6 mt-6" data-reveal>
        <h2 className="section-title">Acceso y requisitos</h2>
        <dl className="grid gap-6 sm:grid-cols-2 mt-6 text-sm">
          <div>
            <dt className="text-muted">Solo por invitación</dt>
            <dd className="mt-1">{product.inviteOnly ? "Sí" : "No"}</dd>
          </div>
          <div>
            <dt className="text-muted">Requiere solicitud</dt>
            <dd className="mt-1">
              {product.requiresApplication ? "Sí" : "No"}
            </dd>
          </div>
        </dl>
        {requirements.length ? (
          <ul className="grid gap-3 mt-6">
            {requirements.map((requirement, index) => (
              <li key={index} className="flex items-start gap-2 text-sm">
                <Check
                  size={20}
                  className="text-[var(--accent)]"
                  aria-hidden="true"
                />
                {requirement}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-muted text-sm">Sin requisitos adicionales.</p>
        )}
      </section>
    </>
  );
}
