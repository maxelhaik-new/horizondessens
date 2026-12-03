import { loadCmsState } from "@/content/store";
import { getCatalog } from "@/services/catalog";
import {
  announcementPages,
  hiddenServicePaths,
  soinsNavOf,
} from "@/services/pages";

import { SiteNavProvider } from "./site-nav";

/**
 * Lit le catalogue (soins visibles, annonce) et le transmet à l'en-tête et
 * aux menus (composants client).
 */
export async function SiteNavData({ children }: { children: React.ReactNode }) {
  const [catalog, { editing }] = await Promise.all([
    getCatalog(),
    loadCmsState(),
  ]);
  const services = catalog.services;
  // Annonce : seulement sur une page autorisée et visible.
  const a = catalog.announcement;
  const page = a && announcementPages().find((p) => p.href === a.href);
  const hidden = hiddenServicePaths(services);
  const announcement =
    a && page && !hidden.includes(page.href) ? { ...a, cta: page.cta } : null;
  return (
    <SiteNavProvider
      value={{
        soins: soinsNavOf(services),
        hiddenPaths: hidden,
        announcement,
        editing,
      }}
    >
      {children}
    </SiteNavProvider>
  );
}
