export type ServiceSlug =
  | "kobido"
  | "calme-et-harmonie"
  | "5-continents"
  | "jambes-legeres"
  | "rituel-horizon";

/**
 * Soin tel que défini dans le code (`local-services.ts`) : structure et
 * réglages par défaut. Une variante = une prestation SimplyBook « 2026 ».
 */
export type LocalService = {
  /** Slug stable utilisé dans le code et les clés de contenu (`service.<slug>.*`). */
  slug: ServiceSlug;
  name: string;
  variants: {
    /**
     * ID de la prestation SimplyBook « 2026 » (une par durée), identité
     * stable de la variante (clé `catalog.variant.<id>`). Jamais l'ID
     * d'une prestation legacy.
     */
    simplybookId: number;
    durationMinutes: number;
    /** `null` = tarif non communiqué. */
    priceEuros: number | null;
  }[];
};

/** Formule d'un soin, réglages du catalogue appliqués (`src/services/catalog/`). */
export type ServiceVariant = {
  simplybookId: number;
  durationMinutes: number;
  /** Prix AFFICHÉ : prix promo si une promo est active, sinon prix normal. */
  priceEuros: number | null;
  /** Prix normal (hors promo). */
  regularPriceEuros: number | null;
  onPromo: boolean;
  /** Prix promo enregistré (même promo éteinte). */
  promoPriceEuros: number | null;
  visible: boolean;
};

export type Service = {
  slug: ServiceSlug;
  name: string;
  /** Visible sur le site (réglage ET au moins une formule visible). */
  visible: boolean;
  /** Réglage « visible » seul (interrupteur de l'éditeur). */
  settingsVisible: boolean;
  variants: ServiceVariant[];
};
