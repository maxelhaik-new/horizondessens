import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { RemixButton, ButtonLink } from "@/components/ui/button-link";
import { getGiftCard } from "@/lib/gift-cards";
import { routes } from "@/lib/navigation";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { formatDuration, formatPrice } from "@/services/format";

export const metadata: Metadata = pageMetadata({
  title: "Paiement interrompu",
  description:
    "Le paiement de votre carte cadeau Horizon des Sens n'a pas abouti : aucun montant n'a été débité.",
  path: routes.carteCadeauInterrompu,
  index: false,
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/*
 * Retour depuis Stripe sans paiement : flèche « retour » de la page de
 * paiement (`cancel_url`, `?carte=`) ou session impossible à créer
 * (`?raison=erreur`, depuis `/carte-cadeau/commander`). Un refus de carte
 * n'arrive pas ici : Stripe l'affiche sur sa page et laisse réessayer.
 * Rien n'est débité ni envoyé dans ces cas. Textes d'interface fixes (pas
 * de clés CMS) : c'est un écran de transaction.
 */
export default function GiftCardInterruptedPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <section className="pt-32 pb-20 md:pt-40 md:pb-28">
      <div className="container-site">
        <Suspense fallback={<Message error={false} />}>
          <Interrupted searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}

async function Interrupted({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const id = typeof params.carte === "string" ? params.carte : "";
  const card = id ? await getGiftCard(id) : undefined;
  const error = params.raison === "erreur";

  return (
    <Message
      error={error}
      retry={
        card ? (
          <form action={routes.carteCadeauCommander} method="post">
            <input type="hidden" name="carte" value={card.id} />
            <RemixButton variant="primary">
              {error ? "Réessayer" : "Reprendre le paiement"}
            </RemixButton>
          </form>
        ) : undefined
      }
      cardLabel={
        card
          ? `Carte cadeau ${card.name.toLowerCase()} ${formatDuration(card.durationMinutes)}, ${formatPrice(card.priceEuros)}`
          : undefined
      }
    />
  );
}

function Message({
  error,
  retry,
  cardLabel,
}: {
  error: boolean;
  retry?: React.ReactNode;
  cardLabel?: string;
}) {
  return (
    <div className="flex max-w-2xl flex-col gap-4 md:gap-6">
      <p className="text-eyebrow text-accent-800 max-md:text-[0.6875rem]">
        Carte cadeau
      </p>
      <h1 className="text-display text-balance">
        {error ? "Le paiement n'a pas pu s'ouvrir" : "Paiement interrompu"}
      </h1>
      <p className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]">
        {error
          ? "Le service de paiement ne répond pas pour le moment. Aucun montant n'a été débité : vous pouvez réessayer dans quelques instants."
          : "Vous avez quitté la page de paiement avant de régler. Aucun montant n'a été débité et rien n'a été envoyé."}
      </p>
      {cardLabel ? (
        <p className="text-body text-ink-soft max-md:text-[0.875rem]">
          {cardLabel}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-6 pt-2">
        {retry ?? (
          <ButtonLink href={`${routes.carteCadeau}#formules`}>
            Revenir aux cartes cadeaux
          </ButtonLink>
        )}
        {retry ? (
          <Link
            href={`${routes.carteCadeau}#formules`}
            className="text-sm font-medium underline decoration-current/30 underline-offset-[6px] hover:decoration-current"
          >
            Choisir une autre carte
          </Link>
        ) : null}
      </div>
      <p className="text-body text-pretty text-ink-soft max-md:text-[0.875rem]">
        Un souci qui persiste ? Appelez le{" "}
        <a
          href={site.phone.href}
          className="font-medium whitespace-nowrap text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
        >
          {site.phone.display}
        </a>{" "}
        ou{" "}
        <Link
          href={`${routes.contact}#ecrire`}
          className="font-medium text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
        >
          écrivez-moi
        </Link>{" "}
        : je vous prépare la carte.
      </p>
    </div>
  );
}
