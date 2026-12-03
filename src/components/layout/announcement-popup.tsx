"use client";

import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";

import { ButtonLink } from "@/components/ui/button-link";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/navigation";

/**
 * Ouverture : quand le visiteur a fait défiler 40 % d'un écran (il a vu le
 * haut de page et son bouton principal), ou après 12 s sans défilement.
 */
const SCROLL_RATIO = 0.4;
const FALLBACK_MS = 12_000;

/** Une annonce déjà fermée ne revient pas pendant la visite. */
const storageKey = (title: string) => `hds-annonce:${title}`;
const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("hds-annonce", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("hds-annonce", callback);
  };
};

export type AnnouncementView = {
  title: string;
  text: string;
  cta: { label: string; anchor: string };
};

/**
 * Annonce en popup sur sa page (`catalog.banner`, réglée dans /reserver en
 * mode édition). Bonnes pratiques :
 * - fenêtre NON bloquante (pas de voile, la page reste utilisable), en bas
 *   à gauche sur ordinateur, en bas de l'écran sur mobile :
 *   pas d'interstitiel qui masque le contenu (pénalisé par Google) ;
 * - ouverte quand le visiteur commence à faire défiler la page (le haut de
 *   page et son bouton restent dégagés), une seule fois par visite ;
 * - `role="dialog"` titré et décrit, sans voler le focus ; croix et Échap
 *   la ferment ; mouvement réduit respecté.
 * En mode édition : affichée tout de suite, avec un lien vers le réglage.
 */
export function AnnouncementPopup({
  announcement,
  editing,
}: {
  announcement: AnnouncementView;
  editing: boolean;
}) {
  const id = useId();
  const key = storageKey(announcement.title);
  const dismissed = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key) === "1",
    () => true,
  );
  const [ready, setReady] = useState(editing);
  const open = ready && (editing || !dismissed);

  useEffect(() => {
    if (editing) return;
    const show = () => setReady(true);
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * SCROLL_RATIO) show();
    };
    const timer = window.setTimeout(show, FALLBACK_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [editing]);

  const close = () => {
    if (editing) {
      setReady(false);
      return;
    }
    sessionStorage.setItem(key, "1");
    window.dispatchEvent(new Event("hds-annonce"));
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-labelledby={`${id}-titre`}
      aria-describedby={announcement.text ? `${id}-texte` : undefined}
      data-annonce
      className={cn(
        "fixed inset-x-3 z-40 animate-settle rounded-[1.75rem] bg-paper-soft p-5 pr-14 text-ink shadow-lift sm:inset-x-auto sm:left-6 sm:w-[23rem] sm:p-6 sm:pr-14",
        editing
          ? "bottom-[5.5rem]"
          : "bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-6",
      )}
    >
      <p
        id={`${id}-titre`}
        className="font-serif text-[1.625rem] leading-tight text-balance italic"
      >
        {announcement.title}
      </p>
      {announcement.text ? (
        <p
          id={`${id}-texte`}
          className="mt-2 text-[0.9375rem] leading-relaxed text-pretty text-ink-soft"
        >
          {announcement.text}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <ButtonLink
          href={announcement.cta.anchor}
          size="sm"
          variant="primary"
          onClick={close}
        >
          {announcement.cta.label}
        </ButtonLink>
        {editing ? (
          <Link
            href={`${routes.reserver}#annonce`}
            className="text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Modifier l&apos;annonce
          </Link>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Fermer l'annonce"
        onClick={close}
        className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-ink-subtle transition-colors hover:bg-ink/[0.05] hover:text-ink"
      >
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
          <path
            d="M4 4l8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
