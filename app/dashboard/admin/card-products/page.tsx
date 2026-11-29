import CardProductItem from "@/src/features/card-products/components/CardProductItem";
import { cardProductService } from "@/src/features/card-products/services/CardProductService";
import Link from "next/link";
import { Plus, CreditCard } from "lucide-react";
export default async function CardProductPage() {
  const products = await cardProductService.getAllCardProduct();
  return (
    <>
      <header className="page-header" data-reveal>
        <div>
          <span className="eyebrow">CATÁLOGO</span>
          <h1 className="page-title">Productos de tarjeta</h1>
          <p className="page-description">
            Consulta las condiciones y el estado de tus {products.length}{" "}
            {products.length === 1 ? "producto" : "productos"}.
          </p>
        </div>
        <Link href="/dashboard/admin/card-products/create" className="button">
          <Plus aria-hidden="true" />
          Crear producto
        </Link>
      </header>
      {products.length ? (
        <div className="product-list">
          {products.map((product) => (
            <CardProductItem key={product.id} CardProduct={product} />
          ))}
        </div>
      ) : (
        <section className="surface empty-state" data-reveal>
          <span className="icon-tile">
            <CreditCard aria-hidden="true" />
          </span>
          <h2 className="section-title">
            El catálogo empieza con una tarjeta.
          </h2>
          <p className="text-muted">
            Usa «Crear producto» para definir el primer producto, sus
            condiciones y requisitos.
          </p>
        </section>
      )}
    </>
  );
}
