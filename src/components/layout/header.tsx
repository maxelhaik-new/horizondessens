"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/brand/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { SoinsMenu } from "@/components/layout/soins-menu";
import { cn } from "@/lib/cn";
import { legalNav, routes } from "@/lib/navigation";

import { AnnouncementPopup } from "./announcement-popup";
import { useSiteNav } from "./site-nav";

/** Pages sans hero sombre : en-tête opaque dès le haut de page. */
const lightPages: readonly string[] = [
  ...legalNav.map((item) => item.href),
  routes.salon,
  routes.carteCadeau,
  routes.carteCadeauMerci,
  routes.carteCadeauInterrompu,
  routes.reserver,
  routes.contact,
];

/**
 * En-tête en pilule flottante (Serelin) : transparente sur le hero sombre,
 * blanche translucide dès qu'on défile. Mobile : menu plein écran. La barre
 * « Réserver » flottante en bas de l'écran a été retirée le 03/12/2026
 * (demande de Maxime) : les appels à réserver sont dans les pages.
 */
export function Header() {
  const { mainNav, announcement, editing } = useSiteNav();
  const [scrolled, setScrolled] = useState(false);
  // Mobile et tablette : l'en-tête s'efface quand on descend, revient dès
  // qu'on remonte (environ 90 px d'écran rendus au contenu).
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const lightPage = lightPages.includes(pathname);

  useEffect(() => {
    // Hystérésis : il faut descendre de 12 px pour masquer, remonter de
    // 48 px pour réafficher (les petits réajustements de la page, comme le
    // rebond iOS ou un changement de mise en page, ne font pas clignoter).
    let last = window.scrollY;
    let down = 0;
    let up = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const delta = y - last;
      last = y;
      if (delta > 0) {
        down += delta;
        up = 0;
      } else {
        up -= delta;
        down = 0;
      }
      if (y < 160 || up > 48) setHidden(false);
      else if (down > 12) setHidden(true);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Menu ouvert : en-tête transparent, texte clair sur le voile sombre.
  const solid = (scrolled || lightPage) && !open;

  return (
    <>
      <header
        data-chrome-skip
        className={cn(
          "fixed inset-x-0 top-0 z-50 pt-[max(0.75rem,env(safe-area-inset-top))] transition-transform duration-500 ease-soft [view-transition-name:site-header] motion-reduce:transition-none md:pt-4",
          hidden && !open && "max-lg:-translate-y-[calc(100%+0.5rem)]",
        )}
      >
        <div className="container-site">
          <div
            className={cn(
              "flex h-16 items-center justify-between gap-6 rounded-full pr-2 pl-5 transition-[background-color,color,box-shadow,backdrop-filter] duration-500 ease-soft md:h-[4.5rem] md:pl-8",
              solid
                ? "bg-paper-soft/90 text-ink shadow-soft backdrop-blur-2xl"
                : "bg-transparent text-white",
            )}
          >
            <Logo />

            <nav aria-label="Navigation principale" className="hidden lg:block">
              <ul className="flex items-center gap-5 text-sm font-medium tracking-[0.016em] whitespace-nowrap xl:gap-8">
                {mainNav.map((item) =>
                  item.label === "Soins" ? (
                    <SoinsMenu key={item.href} solid={solid} />
                  ) : (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "-mx-2 inline-flex min-h-11 items-center px-2 transition-colors",
                          solid
                            ? "text-ink-soft hover:text-ink"
                            : "text-white/75 hover:text-white",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="grid size-11 place-items-center rounded-full lg:hidden"
                aria-expanded={open}
                aria-controls="menu-mobile"
                aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
                onClick={() => setOpen((v) => !v)}
              >
                {/* Deux barres qui pivotent en croix (0.6 s). */}
                <span aria-hidden className="relative block size-4">
                  {[0, 1].map((bar) => (
                    <span
                      key={bar}
                      className={cn(
                        "absolute left-0 h-0.5 w-4 rounded-full bg-current transition-all duration-600 ease-[cubic-bezier(0.4,0,0.2,1)]",
                        open
                          ? cn(
                              "top-[7px]",
                              bar === 0 ? "rotate-45" : "-rotate-45",
                            )
                          : bar === 0
                            ? "top-[3px]"
                            : "top-[11px]",
                      )}
                    />
                  ))}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {announcement && announcement.href === pathname && !open ? (
        <AnnouncementPopup
          key={announcement.title}
          announcement={announcement}
          editing={editing}
        />
      ) : null}

      <MobileMenu
        id="menu-mobile"
        open={open}
        onNavigate={() => setOpen(false)}
      />
    </>
  );
}
