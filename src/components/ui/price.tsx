import { cn } from "@/lib/cn";
import { formatDuration, formatPrice } from "@/services/format";
import type { ServiceVariant } from "@/services/types";

type PriceProps = {
  variant: Pick<ServiceVariant, "priceEuros" | "regularPriceEuros" | "onPromo">;
  /** Classe du prix normal barré (en promo). */
  strikeClassName?: string;
  className?: string;
};

/**
 * Prix d'une formule. En promo : prix normal barré, puis prix promo, avec
 * un texte lisible par les lecteurs d'écran. Toutes les mentions de prix
 * d'une formule passent par ce composant.
 */
export function Price({ variant, strikeClassName, className }: PriceProps) {
  if (variant.priceEuros === null)
    return <span className={className}>Tarif à venir</span>;
  if (!variant.onPromo || variant.regularPriceEuros === null)
    return <span className={className}>{formatPrice(variant.priceEuros)}</span>;
  return (
    <span className={cn("inline-flex items-baseline gap-[0.4em]", className)}>
      <s className={cn("font-normal opacity-60", strikeClassName)}>
        <span className="sr-only">Prix normal </span>
        {formatPrice(variant.regularPriceEuros)}
      </s>
      <span>
        <span className="sr-only">, en promotion à </span>
        {formatPrice(variant.priceEuros)}
      </span>
    </span>
  );
}

/** « 1h15 · 120 € », promo comprise. */
export function VariantPrice({
  variant,
  className,
}: {
  variant: PriceProps["variant"] & Pick<ServiceVariant, "durationMinutes">;
  className?: string;
}) {
  return (
    <span className={className}>
      {formatDuration(variant.durationMinutes)}
      {variant.priceEuros === null ? null : (
        <>
          {" · "}
          <Price variant={variant} />
        </>
      )}
    </span>
  );
}
