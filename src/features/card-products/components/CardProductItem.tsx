import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CardFace from "../../cards/components/CardFace";
import styles from "./CardProductItem.module.css";
import type { CardProductWithCreator } from "../types";
export default function CardProductItem({
  CardProduct: product,
}: {
  CardProduct: CardProductWithCreator;
}) {
  return (
    <article className="surface product-row" data-reveal>
      <div className="product-row-main">
        <div className={styles.preview} aria-hidden="true">
          <CardFace product={product} miniature />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2>{product.name}</h2>
            <span
              className={`badge ${product.isActive ? "" : "badge-neutral"}`}
            >
              {product.isActive ? "Activo" : "Inactivo"}
            </span>
          </div>
          <p>
            {product.type === "credit" ? "Crédito" : "Débito"} · Nivel{" "}
            {product.tier} · Anualidad{" "}
            {new Intl.NumberFormat("es-MX", {
              style: "currency",
              currency: "MXN",
            }).format(product.annualFeeCents / 100)}
            {" · "}{product.requiresApplication ? "Por solicitud" : "Emisión directa"}
          </p>
        </div>
      </div>
      <Link
        href={`/dashboard/admin/card-products/${product.slug}`}
        className="button button-secondary"
        aria-label={`Ver detalle de ${product.name}`}
      >
        Ver detalle
        <ArrowUpRight aria-hidden="true" />
      </Link>
    </article>
  );
}
