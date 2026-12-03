import Link from "next/link";

import { ChevronRightIcon } from "@/components/ui/icons";
import { VariantPrice } from "@/components/ui/price";
import { cn } from "@/lib/cn";
import type { ServiceVariant } from "@/services/types";

/*
 * Ligne de soin compacte (mobile), partagée par l'accueil et « Soins et
 * tarifs » (03/12/2026) : vignette, nom, sous-titre, tarifs, chevron ; toute
 * la ligne mène à la page du soin, où l'on réserve. Les cartes qui
 * l'utilisent posent la grille `grid-cols-[4.75rem_minmax(0,1fr)_auto]` et
 * `relative` ; ces deux pièces en fournissent la fin.
 */

/** Durées et tarifs en ligne (« 1h · 100 €   1h15 · 120 € »). */
export function VariantPriceList({
  variants,
  className,
  itemClassName,
}: {
  variants: readonly ServiceVariant[];
  className?: string;
  itemClassName?: string;
}) {
  return (
    <ul
      aria-label="Durées et tarifs"
      className={cn("flex flex-wrap gap-x-3 gap-y-1", className)}
    >
      {variants.map((variant) => (
        <li
          key={variant.durationMinutes}
          className={cn(
            "text-[0.8125rem] font-medium text-ink-soft tabular-nums",
            itemClassName,
          )}
        >
          <VariantPrice variant={variant} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Chevron et lien superposé à toute la carte (mobile seulement, `md:hidden`).
 * La carte parente doit être `relative` et arrondie à 1,25 rem sur mobile.
 */
export function CompactRowLink({ href, name }: { href: string; name: string }) {
  return (
    <>
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-full bg-blush text-ink md:hidden"
      >
        <ChevronRightIcon className="size-4" />
      </span>
      <Link
        href={href}
        className="absolute inset-0 rounded-[1.25rem] md:hidden"
      >
        <span className="sr-only">Découvrir : {name}</span>
      </Link>
    </>
  );
}
