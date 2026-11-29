"use client";

import { useId, useState } from "react";
import {
  CircleCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Snowflake,
  XCircle,
} from "lucide-react";
import type { UserCard } from "../types";
import CardFace from "./CardFace";
import styles from "./UserCardList.module.css";

const cardStatuses = {
  active: { label: "Activa", icon: CircleCheck },
  frozen: { label: "Congelada", icon: Snowflake },
  blocked: { label: "Bloqueada", icon: LockKeyhole },
  cancelled: { label: "Cancelada", icon: XCircle },
} satisfies Record<
  UserCard["status"],
  { label: string; icon: typeof CircleCheck }
>;

const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export default function UserCardItem({ card }: { card: UserCard }) {
  const [numberVisible, setNumberVisible] = useState(false);
  const numberId = useId();
  const status = cardStatuses[card.status];
  const StatusIcon = status.icon;
  const VisibilityIcon = numberVisible ? EyeOff : Eye;
  const isCredit = card.productType === "credit";
  const expiry = `${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}`;
  const displayedNumber = numberVisible
    ? card.cardNumber.match(/.{1,4}/g)?.join(" ")
    : `•••• •••• •••• ${card.last4}`;

  return (
    <article className={styles.item} aria-labelledby={`card-${card.id}`}>
      <CardFace
        className={styles.cardFace}
        product={{
          name: card.productName,
          slug: card.productSlug,
          type: card.productType,
        }}
        holderName={card.holderName}
        expiry={expiry}
        number={
          <p
            id={numberId}
            className={styles.number}
            aria-live="polite"
            aria-atomic="true"
          >
            <span
              key={numberVisible ? "visible" : "hidden"}
              className={styles.numberValue}
              aria-hidden="true"
            >
              {displayedNumber}
            </span>
            <span className={styles.srOnly}>
              {numberVisible
                ? `Número de tarjeta ${card.cardNumber.split("").join(" ")}`
                : `Terminación ${card.last4}`}
            </span>
          </p>
        }
      />
      <div className={styles.details}>
        <span className={`${styles.status} ${styles[card.status]}`}>
          <StatusIcon aria-hidden="true" />
          {status.label}
        </span>
        <h3 id={`card-${card.id}`} className={styles.productName}>
          {card.productName}
        </h3>
        <dl className={styles.facts}>
          <div>
            <dt>Titular</dt>
            <dd>{card.holderName}</dd>
          </div>
          <div>
            <dt>Cuenta vinculada</dt>
            <dd className={styles.accountNumber}>
              {card.accountNumber.match(/.{1,4}/g)?.join(" ")}
            </dd>
          </div>
          {isCredit && card.creditLimitCents !== null && (
            <div>
              <dt>Límite de crédito</dt>
              <dd>{currency.format(card.creditLimitCents / 100)}</dd>
            </div>
          )}
        </dl>
        <button
          type="button"
          className={styles.numberToggle}
          aria-pressed={numberVisible}
          aria-controls={numberId}
          aria-label={`${numberVisible ? "Ocultar" : "Mostrar"} número de ${card.productName}, terminación ${card.last4}`}
          onClick={() => setNumberVisible((visible) => !visible)}
        >
          <VisibilityIcon aria-hidden="true" />
          <span>{numberVisible ? "Ocultar número" : "Mostrar número"}</span>
        </button>
      </div>
    </article>
  );
}
