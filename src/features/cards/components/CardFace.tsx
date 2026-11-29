import type { ReactNode } from "react";
import { Wifi } from "lucide-react";
import type { SelectCardProduct } from "../../card-products/types";
import styles from "./CardFace.module.css";

const designs: Record<string, string> = {
  "riven-esencial": styles.white,
  "riven-verde": styles.green,
  "riven-cielo": styles.sky,
  "riven-azul": styles.blue,
  "riven-violeta": styles.violet,
  "riven-black": styles.black,
};

export function CardSwatch({ slug }: { slug: string }) {
  return (
    <span
      className={`${styles.swatch} ${designs[slug] ?? styles.green}`}
      aria-hidden="true"
    >
      <span className={styles.logo}>Riven</span>
    </span>
  );
}

type Props = {
  product?: Pick<SelectCardProduct, "name" | "slug" | "type"> | null;
  holderName?: string;
  number?: ReactNode;
  expiry?: string;
  miniature?: boolean;
  compactOnMobile?: boolean;
  className?: string;
};

export default function CardFace({
  product,
  holderName,
  number,
  expiry,
  miniature = false,
  compactOnMobile = false,
  className = "",
}: Props) {
  const design = designs[product?.slug ?? ""] ?? styles.green;
  return (
    <div
      className={`${styles.card} ${design} ${miniature ? styles.miniature : ""} ${compactOnMobile ? styles.responsive : ""} ${className}`}
    >
      <div className={styles.sheen} data-card-sheen aria-hidden="true" />
      <div className={styles.top}>
        <span className={styles.logo}>Riven</span>
        <span className={styles.type}>
          {product?.type === "credit" ? "Crédito" : "Débito"}
        </span>
      </div>
      <div className={styles.chipRow} aria-hidden="true">
        <span className={styles.chip}>
          <i />
          <i />
          <i />
        </span>
        <Wifi className={styles.contactless} />
      </div>
      {number}
      <div className={styles.bottom}>
        <div className={styles.identity}>
          <p className={styles.product}>{product?.name ?? "Tu próxima tarjeta"}</p>
          {!miniature && (
            <p className={styles.holder}>{holderName || "Hecha para ti"}</p>
          )}
        </div>
        {expiry && (
          <span className={styles.expiry}>
            <span className={styles.srOnly}>Vence </span>
            {expiry}
          </span>
        )}
      </div>
    </div>
  );
}
