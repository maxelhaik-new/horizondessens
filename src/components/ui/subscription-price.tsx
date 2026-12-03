import { getCatalog } from "@/services/catalog";

/**
 * Prix de l'abonnement Kobido, calculé (prix normal de la séance moins la
 * remise) : il suit les changements de tarif faits dans /reserver. Aucun
 * montant n'est écrit dans les textes éditables.
 */
export async function SubscriptionPrice({ className }: { className?: string }) {
  const subscription = (await getCatalog()).subscription();
  if (!subscription) return null;
  return (
    <span className={className}>
      {subscription.perSessionEuros} € la séance au lieu de{" "}
      {subscription.regularEuros} €
    </span>
  );
}
