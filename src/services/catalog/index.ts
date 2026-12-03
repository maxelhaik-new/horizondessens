import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { loadCmsState } from "@/content/store";
import { routes } from "@/lib/navigation";

import { localServices } from "../local-services";
import type { ServiceSlug } from "../types";
import { buildCatalog } from "./model";

export * from "./model";

/**
 * Catalogue des soins pour la requête en cours : soins du code + réglages
 * publiés (mis en cache, invalidés à la publication), brouillons compris en
 * mode édition. Point d'entrée unique : `getServices()` et `getService()`
 * (`get-services.ts`) n'en sont que des raccourcis.
 */
export const getCatalog = cache(async () => {
  const { values } = await loadCmsState();
  return buildCatalog(localServices, values);
});

/**
 * Soin d'une page de soin. Masqué : redirection temporaire (307) vers
 * « Soins et tarifs » pour les visiteurs (le référencement est gardé pour
 * son retour) ; en mode édition la page reste visible, signalée.
 */
export async function serviceForPage(slug: ServiceSlug) {
  const [catalog, { editing }] = await Promise.all([
    getCatalog(),
    loadCmsState(),
  ]);
  const service = catalog.find(slug);
  if (service) return { service, hidden: false } as const;
  if (!editing) redirect(routes.reserver);
  return { service: catalog.findAny(slug), hidden: true } as const;
}
