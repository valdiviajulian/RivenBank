import type { UserCard } from "../types";
import UserCardItem from "./UserCardItem";
import styles from "./UserCardList.module.css";

export default function UserCardList({ cards }: { cards: UserCard[] }) {
  return (
    <section className={styles.root} aria-labelledby="user-cards-title">
      <header className={styles.heading} data-reveal>
        <h2 id="user-cards-title" className="section-title">
          Tus tarjetas
        </h2>
        <span className={styles.count}>
          {cards.length} {cards.length === 1 ? "tarjeta" : "tarjetas"}
        </span>
      </header>
      <ul className={styles.list}>
        {cards.map((card) => (
          <li key={card.id} data-reveal>
            <UserCardItem card={card} />
          </li>
        ))}
      </ul>
    </section>
  );
}
