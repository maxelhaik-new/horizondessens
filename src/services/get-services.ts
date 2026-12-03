import "server-only";

import { getCatalog } from "./catalog";
import type { Service, ServiceSlug } from "./types";

/**
 * Raccourcis vers le catalogue (`src/services/catalog/`) : soins VISIBLES,
 * réduits à leurs formules visibles, prix promo appliqués.
 */
export async function getServices(): Promise<Service[]> {
  return (await getCatalog()).services;
}

/** Soin visible, sinon `undefined` (soin masqué depuis /reserver). */
export async function getService(
  slug: ServiceSlug,
): Promise<Service | undefined> {
  return (await getCatalog()).find(slug);
}
