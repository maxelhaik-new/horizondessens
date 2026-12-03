"use client";

import { createContext, useContext, useMemo } from "react";

import { mainNav } from "@/lib/navigation";
import type { SoinNavItem } from "@/services/pages";

import type { AnnouncementView } from "./announcement-popup";

type SiteNav = {
  /** Pages de soin visibles (sous-menus). */
  soins: SoinNavItem[];
  /** Pages des soins masqués : retirées de la navigation principale. */
  hiddenPaths: string[];
  /** Annonce active (popup sur sa page `href`), sinon `null`. */
  announcement: (AnnouncementView & { href: string }) | null;
  /** Mode édition du CMS. */
  editing: boolean;
};

const SiteNavContext = createContext<SiteNav>({
  soins: [],
  hiddenPaths: [],
  announcement: null,
  editing: false,
});

/** Fourni par `SiteNavData` (serveur, catalogue des soins). */
export function SiteNavProvider({
  value,
  children,
}: {
  value: SiteNav;
  children: React.ReactNode;
}) {
  return <SiteNavContext value={value}>{children}</SiteNavContext>;
}

/** Soins visibles et navigation principale sans les soins masqués. */
export function useSiteNav() {
  const { soins, hiddenPaths, announcement, editing } =
    useContext(SiteNavContext);
  const nav = useMemo(
    () => mainNav.filter((item) => !hiddenPaths.includes(item.href)),
    [hiddenPaths],
  );
  return { soins, mainNav: nav, announcement, editing };
}
