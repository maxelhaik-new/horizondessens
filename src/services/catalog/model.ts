import type {
  LocalService,
  Service,
  ServiceSlug,
  ServiceVariant,
} from "../types";

/*
 * Catalogue des soins : modèle pur (aucun accès réseau), testé par
 * `tests/catalog.test.ts`.
 *
 * La STRUCTURE des soins (slug, nom, page, variantes et leur prestation
 * SimplyBook) est fixée dans le code (`local-services.ts`). Les RÉGLAGES
 * éditables depuis /reserver en mode édition (visibilité, durée, prix,
 * promo, bandeau) sont des valeurs du mini-CMS, sous des clés réservées :
 *
 * - `catalog.service.<slug>`        → { visible }
 * - `catalog.variant.<simplybookId>` → { durationMinutes, priceEuros, visible,
 *                                       promoPriceEuros, promoActive }
 * - `catalog.banner`                → annonce en popup { active, title, text,
 *                                       href } (nom de clé historique : c'était
 *                                       un bandeau)
 *
 * Elles passent par les brouillons, « Publier » et l'historique du CMS
 * (`cms_drafts`, `cms_publish()`, `cms_revisions`). Valeur absente ou
 * invalide : réglage du code.
 */

export const catalogKey = {
  service: (slug: ServiceSlug) => `catalog.service.${slug}` as const,
  variant: (simplybookId: number) => `catalog.variant.${simplybookId}` as const,
  /** Annonce en popup (clé historique : l'annonce était un bandeau). */
  announcement: "catalog.banner",
} as const;

export const isCatalogKey = (key: string) => key.startsWith("catalog.");

export type ServiceSettings = { visible: boolean };

export type VariantSettings = {
  durationMinutes: number;
  priceEuros: number;
  visible: boolean;
  /** Prix promo, gardé même promo éteinte (on la rallume d'un geste). */
  promoPriceEuros: number | null;
  promoActive: boolean;
};

/** Annonce en popup sur une page (promotion, nouveauté). */
export type AnnouncementSettings = {
  active: boolean;
  title: string;
  /** Facultatif. */
  text: string;
  /** Page où le popup s'affiche. */
  href: string;
};

/** Abonnement Kobido : 6 séances par an, remise par séance. */
export const SUBSCRIPTION_DISCOUNT_EUROS = 10;
export const ANNOUNCEMENT_TITLE_MAX = 60;
export const ANNOUNCEMENT_TEXT_MAX = 160;
export const PRICE_MIN = 1;
export const PRICE_MAX = 1000;
export const DURATION_MIN = 15;
export const DURATION_MAX = 240;
export const DURATION_STEP = 5;

export const defaultAnnouncement: AnnouncementSettings = {
  active: false,
  title: "",
  text: "",
  href: "/reserver",
};

/* ------------------------------------------------------------------ */
/* Lecture des valeurs stockées (forme stricte, sinon `null`)          */
/* ------------------------------------------------------------------ */

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => Number.isInteger(v);

export function parseServiceSettings(raw: unknown): ServiceSettings | null {
  if (!isRecord(raw) || typeof raw.visible !== "boolean") return null;
  return { visible: raw.visible };
}

export function parseVariantSettings(raw: unknown): VariantSettings | null {
  if (!isRecord(raw)) return null;
  const { durationMinutes, priceEuros, visible, promoPriceEuros, promoActive } =
    raw;
  if (
    !isInt(durationMinutes) ||
    !isInt(priceEuros) ||
    typeof visible !== "boolean" ||
    !(promoPriceEuros === null || isInt(promoPriceEuros)) ||
    typeof promoActive !== "boolean"
  )
    return null;
  return { durationMinutes, priceEuros, visible, promoPriceEuros, promoActive };
}

export function parseAnnouncementSettings(
  raw: unknown,
): AnnouncementSettings | null {
  if (!isRecord(raw)) return null;
  const { active, title, text, href } = raw;
  if (
    typeof active !== "boolean" ||
    typeof text !== "string" ||
    typeof href !== "string"
  )
    return null;
  // Ancienne forme (bandeau : un seul texte) → ce texte devient le titre.
  if (title === undefined) return { active, title: text, text: "", href };
  if (typeof title !== "string") return null;
  return { active, title, text, href };
}

/* ------------------------------------------------------------------ */
/* Validation des saisies (messages pour l'interface)                 */
/* ------------------------------------------------------------------ */

const isPrice = (n: number) =>
  Number.isInteger(n) && n >= PRICE_MIN && n <= PRICE_MAX;

/**
 * Réglages d'une variante. `siblingDurations` : durées des AUTRES
 * variantes du même soin (deux durées identiques rendraient les ancres
 * `#reserver-<minutes>` ambiguës).
 */
export function validateVariantSettings(
  s: VariantSettings,
  siblingDurations: number[] = [],
): string[] {
  const errors: string[] = [];
  if (
    !Number.isInteger(s.durationMinutes) ||
    s.durationMinutes < DURATION_MIN ||
    s.durationMinutes > DURATION_MAX ||
    s.durationMinutes % DURATION_STEP !== 0
  )
    errors.push(
      `Durée : entre ${DURATION_MIN} et ${DURATION_MAX} minutes, par pas de ${DURATION_STEP}.`,
    );
  else if (siblingDurations.includes(s.durationMinutes))
    errors.push("Ce soin a déjà une formule de cette durée.");
  if (!isPrice(s.priceEuros))
    errors.push(
      `Prix : un nombre entier d'euros, de ${PRICE_MIN} à ${PRICE_MAX}.`,
    );
  if (s.promoPriceEuros !== null && !isPrice(s.promoPriceEuros))
    errors.push("Prix promo : un nombre entier d'euros.");
  if (s.promoActive && s.promoPriceEuros === null)
    errors.push("Indiquez le prix promo avant d'activer la promotion.");
  if (
    s.promoPriceEuros !== null &&
    isPrice(s.priceEuros) &&
    s.promoPriceEuros >= s.priceEuros
  )
    errors.push("Le prix promo doit être inférieur au prix normal.");
  return errors;
}

export function validateAnnouncementSettings(
  a: AnnouncementSettings,
  allowedHrefs: readonly string[],
): string[] {
  const errors: string[] = [];
  const title = a.title.trim();
  if (title.length > ANNOUNCEMENT_TITLE_MAX)
    errors.push(`Titre : ${ANNOUNCEMENT_TITLE_MAX} caractères au maximum.`);
  if (a.text.trim().length > ANNOUNCEMENT_TEXT_MAX)
    errors.push(`Texte : ${ANNOUNCEMENT_TEXT_MAX} caractères au maximum.`);
  if (a.active && title.length === 0)
    errors.push("Écrivez le titre de l'annonce avant de l'activer.");
  if (!allowedHrefs.includes(a.href)) errors.push("Page inconnue.");
  return errors;
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                          */
/* ------------------------------------------------------------------ */

export type Announcement = { title: string; text: string; href: string };

export type Subscription = {
  /** Prix de la séance dans l'abonnement. */
  perSessionEuros: number;
  /** Prix normal de la séance de référence. */
  regularEuros: number;
};

export class Catalog {
  constructor(
    /** Tous les soins, masqués compris, variantes masquées comprises. */
    readonly all: readonly Service[],
    /** Réglages de l'annonce (même éteinte : pour l'édition). */
    readonly announcementSettings: AnnouncementSettings,
  ) {}

  /** Soins visibles, réduits à leurs variantes visibles. */
  get services(): Service[] {
    return this.all
      .filter((s) => s.visible)
      .map((s) => ({ ...s, variants: s.variants.filter((v) => v.visible) }));
  }

  /** Soin visible (variantes visibles seulement), sinon `undefined`. */
  find(slug: ServiceSlug): Service | undefined {
    return this.services.find((s) => s.slug === slug);
  }

  /** Soin, même masqué (mode édition). */
  findAny(slug: ServiceSlug): Service | undefined {
    return this.all.find((s) => s.slug === slug);
  }

  isVisible(slug: ServiceSlug) {
    return this.find(slug) !== undefined;
  }

  /** Annonce à afficher (popup sur sa page), ou `null`. */
  get announcement(): Announcement | null {
    const { active, title, text, href } = this.announcementSettings;
    return active && title.trim()
      ? { title: title.trim(), text: text.trim(), href }
      : null;
  }

  /** Fourchette des prix affichés (promos comprises), pour le JSON-LD. */
  priceRange(): [number, number] | null {
    const prices = this.services.flatMap((s) =>
      s.variants.flatMap((v) => (v.priceEuros === null ? [] : [v.priceEuros])),
    );
    return prices.length ? [Math.min(...prices), Math.max(...prices)] : null;
  }

  /**
   * Abonnement Kobido : prix normal de la séance la plus courte, moins la
   * remise. Les promos ne s'y ajoutent pas. `null` si le Kobido est masqué.
   */
  subscription(): Subscription | null {
    const kobido = this.find("kobido");
    const regular = kobido?.variants
      .map((v) => v.regularPriceEuros)
      .find((p): p is number => p !== null);
    if (regular === undefined) return null;
    return {
      perSessionEuros: Math.max(0, regular - SUBSCRIPTION_DISCOUNT_EUROS),
      regularEuros: regular,
    };
  }
}

/** Applique les réglages stockés aux soins du code. */
export function buildCatalog(
  base: readonly LocalService[],
  values: Record<string, unknown>,
): Catalog {
  const all = base.map((service): Service => {
    const settings = parseServiceSettings(
      values[catalogKey.service(service.slug)],
    );
    const variants = service.variants.map((v): ServiceVariant => {
      const s = parseVariantSettings(
        values[catalogKey.variant(v.simplybookId)],
      );
      const regular = s ? s.priceEuros : v.priceEuros;
      const onPromo =
        !!s && s.promoActive && s.promoPriceEuros !== null && regular !== null;
      return {
        simplybookId: v.simplybookId,
        durationMinutes: s?.durationMinutes ?? v.durationMinutes,
        regularPriceEuros: regular,
        priceEuros: onPromo ? s.promoPriceEuros : regular,
        onPromo,
        promoPriceEuros: s?.promoPriceEuros ?? null,
        visible: s?.visible ?? true,
      };
    });
    return {
      slug: service.slug,
      name: service.name,
      // Un soin dont toutes les formules sont masquées est masqué.
      visible: (settings?.visible ?? true) && variants.some((v) => v.visible),
      settingsVisible: settings?.visible ?? true,
      variants,
    };
  });
  const announcement =
    parseAnnouncementSettings(values[catalogKey.announcement]) ??
    defaultAnnouncement;
  return new Catalog(all, announcement);
}

/** Réglages actuels d'une variante (pour pré-remplir l'éditeur). */
export function variantSettingsOf(v: ServiceVariant): VariantSettings {
  return {
    durationMinutes: v.durationMinutes,
    priceEuros: v.regularPriceEuros ?? 0,
    visible: v.visible,
    promoPriceEuros: v.promoPriceEuros,
    promoActive: v.onPromo,
  };
}
