import { requireBankingPage } from "@/src/lib/auth-server";
import CardApplicationFlow from "@/src/features/card-applications/components/CardApplicationFlow";
import { Wallet, ShieldCheck } from "lucide-react";
import { cardService } from "@/src/features/cards/services/CardService";
import UserCardList from "@/src/features/cards/components/UserCardList";
export default async function BankingPage() {
  const session = await requireBankingPage();

  const userCards = await cardService.getUserCards(session.user.id);
  return (
    <>
      <header className="page-header" data-reveal>
        <div>
          <span className="eyebrow">BANCA PERSONAL</span>
          <h1 className="page-title">Mi banca</h1>
          <p className="page-description">
            {session.user.name.split(" ")[0]},{" "}
            {userCards.length > 0
              ? "aquí tienes tus tarjetas y sus detalles, en un solo lugar."
              : "conoce tus opciones y encuentra tu próxima tarjeta."}
          </p>
        </div>
      </header>
      <div
        className="overview-grid"
        style={userCards.length > 0 ? { alignItems: "start" } : undefined}
      >
        {userCards.length > 0 ? (
          <UserCardList cards={userCards} />
        ) : (
          <section className="surface empty-state" data-reveal>
            <span className="icon-tile">
              <Wallet aria-hidden="true" />
            </span>
            <h2 className="section-title">Tu banca empieza contigo.</h2>
            <p className="text-muted max-w-md">
              Aquí encontrarás tus productos y operaciones cuando estén
              disponibles. Por ahora puedes explorar el catálogo de tarjetas y
              revisar sus condiciones.
            </p>
          </section>
        )}
        <div data-reveal>
          <CardApplicationFlow userName={session.user.name} />
        </div>
      </div>
      <div className="notice" data-reveal>
        <ShieldCheck aria-hidden="true" />
        <p>
          Antes de elegir, revisa los costos y requisitos de cada producto. La
          selección de una tarjeta no implica su aprobación ni emisión.
        </p>
      </div>
    </>
  );
}
