import type { ServiceVariant } from "./types";

/** 75 → "1h15", 60 → "1h", 45 → "45 min". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

export function formatPrice(euros: number): string {
  return `${euros} €`;
}

type PricedVariant = Pick<ServiceVariant, "durationMinutes" | "priceEuros"> &
  Partial<Pick<ServiceVariant, "regularPriceEuros" | "onPromo">>;

/** "1h · 100 €" (prix affiché, promo comprise). */
export function formatVariant(variant: PricedVariant): string {
  const duration = formatDuration(variant.durationMinutes);
  return variant.priceEuros === null
    ? duration
    : `${duration} · ${formatPrice(variant.priceEuros)}`;
}

/** "1h15 · 115 € au lieu de 135 €" en promo, sinon comme `formatVariant`. */
export function describeVariant(variant: PricedVariant): string {
  const base = formatVariant(variant);
  return variant.onPromo && variant.regularPriceEuros != null
    ? `${base} au lieu de ${formatPrice(variant.regularPriceEuros)}`
    : base;
}
