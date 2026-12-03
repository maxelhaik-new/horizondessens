import { routes } from "@/lib/navigation";

import { localServices } from "./local-services";
import type { Service, ServiceSlug } from "./types";

/**
 * Pages de soin (hors Kobido) : gabarit générique en 5 sections
 * (`src/components/service-page/`), et page sur mesure du 5 Continents.
 *
 * Une entrée = une page. Les textes et images sont dans le registre de contenu
 * (`soin.<slug>.*`, via `servicePageFields`) ; nom, durées et prix viennent des
 * prestations (SimplyBook). Ici, uniquement ce qui est fixé dans le code :
 * URL, libellés d'interface et options d'affichage.
 *
 * Le Kobido garde sa page sur mesure (`/kobido`).
 */
type ServicePageConfig = {
  /** URL de la page (mot-clé SEO dedans). */
  path: string;
  /** Nom court pour le fil d'Ariane et les boutons. */
  label: string;
  /** Badge affiché dans le hero (le texte vient de `home.5c.licence`). */
  badge?: "m5c";
  /** Cadrage de l'image du hero plein cadre (classe `object-[x_y]`). */
  heroPosition?: string;
};

const pages = {
  "calme-et-harmonie": {
    path: "/massage-calme-et-harmonie",
    label: "Calme et harmonie",
    heroPosition: "object-[50%_30%]",
  },
  "5-continents": {
    path: routes.cinqContinents,
    label: "Massage des 5 Continents",
    badge: "m5c",
  },
  "jambes-legeres": {
    path: "/jambes-legeres-reflexologie-plantaire",
    label: "Jambes légères",
    heroPosition: "object-[50%_60%]",
  },
  "rituel-horizon": {
    path: "/rituel-horizon",
    label: "Rituel Horizon",
    heroPosition: "object-[50%_40%]",
  },
} as const satisfies Partial<Record<ServiceSlug, ServicePageConfig>>;

export type ServicePageSlug = keyof typeof pages;
export const servicePages: Record<ServicePageSlug, ServicePageConfig> = pages;

/**
 * Pages sur le gabarit générique en 5 sections (`service-page/service-page.tsx`).
 * Le 5 Continents a sa page sur mesure (`src/components/five-continents/`),
 * comme le Kobido, mais partage le socle commun (hero, réserver, FAQ).
 */
export type TemplateServicePageSlug = Exclude<ServicePageSlug, "5-continents">;

/** Page d'un soin (le Kobido a sa page sur mesure). */
export function servicePath(slug: ServiceSlug) {
  return slug === "kobido" ? routes.kobido : servicePages[slug].path;
}

/** Lien vers le module de réservation d'un soin, durée présélectionnée si donnée. */
export function bookingAnchor(slug: ServiceSlug, minutes?: number) {
  return `${servicePath(slug)}#reserver${minutes ? `-${minutes}` : ""}`;
}

export type SoinNavItem = { label: string; href: string };

/**
 * Sous-menu « Soins » et liens du pied de page : une entrée par page de
 * soin VISIBLE (liste lue dans le catalogue, `getServices()`).
 */
export function soinsNavOf(services: readonly Service[]): SoinNavItem[] {
  return services.map((service) => ({
    label: service.name,
    href: servicePath(service.slug),
  }));
}

/** Pages des soins masqués (retirées des menus et du sitemap). */
export function hiddenServicePaths(visible: readonly Service[]): string[] {
  const shown = new Set(visible.map((s) => s.slug));
  return localServices
    .filter((s) => !shown.has(s.slug))
    .map((s) => servicePath(s.slug));
}

/** Page qui peut porter l'annonce en popup, et l'action proposée. */
export type AnnouncementPage = {
  label: string;
  href: string;
  /** Bouton du popup : mène à la section utile de la page. */
  cta: { label: string; anchor: string };
};

/** Pages où l'annonce peut s'afficher (liste blanche). */
export function announcementPages(): AnnouncementPage[] {
  return [
    {
      label: "Carte cadeau",
      href: routes.carteCadeau,
      cta: { label: "Choisir ma carte", anchor: "#formules" },
    },
    {
      label: "Soins et tarifs",
      href: routes.reserver,
      cta: { label: "Voir les soins", anchor: "#soins" },
    },
    ...localServices.map((service) => ({
      label: service.name,
      href: servicePath(service.slug),
      cta: { label: "Réserver", anchor: "#reserver" },
    })),
  ];
}
