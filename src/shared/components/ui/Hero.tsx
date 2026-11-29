import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  ListChecks,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import CardApplicationCard from "@/src/features/card-applications/components/CardApplicationCard";
const benefits = [
  {
    icon: CreditCard,
    title: "Una tarjeta que va contigo",
    description:
      "Explora los productos disponibles y compara sus condiciones antes de elegir.",
  },
  {
    icon: ListChecks,
    title: "Cada paso, claro",
    description:
      "Revisa los requisitos y confirma tu selección con toda la información a la vista.",
  },
  {
    icon: LockKeyhole,
    title: "Tu propio espacio",
    description:
      "Accede a tu cuenta y consulta tu información desde un solo lugar.",
  },
];
export default function Hero() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="hero-layout" aria-labelledby="hero-title">
        <div className="hero-copy" data-reveal>
          <span className="eyebrow">MENOS COMPLICACIONES. MÁS CLARIDAD.</span>
          <h1 id="hero-title">
            Tu dinero.
            <br />
            Tu ritmo.
            <br />
            <span>Tu siguiente paso.</span>
          </h1>
          <p>
            Un espacio para conocer tus opciones, elegir tu próxima tarjeta y
            tener tu banca más cerca.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/auth/create-account">
              Crear mi cuenta <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="button button-ghost" href="/auth/login">
              Ya tengo una cuenta <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="hero-note">
            <ShieldCheck aria-hidden="true" /> Información clara. Decisiones a
            tu ritmo.
          </div>
        </div>
        <div className="hero-visual" data-reveal>
          <div className="hero-visual-label">
            <span>HECHA PARA TU DÍA A DÍA</span>
            <ArrowUpRight size={20} aria-hidden="true" />
          </div>
          <div className="hero-card">
            <CardApplicationCard />
          </div>
          <div className="hero-visual-note">
            <CreditCard aria-hidden="true" />
            <span>Una tarjeta. Nuevas posibilidades.</span>
          </div>
        </div>
      </section>
      <section
        id="como-funciona"
        className="benefits"
        aria-label="Conoce Riven"
      >
        {benefits.map(({ icon: Icon, title, description }) => (
          <article key={title} className="benefit" data-reveal>
            <span className="icon-tile">
              <Icon aria-hidden="true" />
            </span>
            <div>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
