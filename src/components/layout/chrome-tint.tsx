"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CHROME_EVENT } from "@/lib/chrome-color";

/**
 * Teinte de la barre d'état et de la barre d'outils de Safari 26 (iOS),
 * pour une expérience plein écran (03/12/2026, demande de Maxime).
 *
 * Safari 26 ignore `theme-color` : il teinte le haut et le bas de l'écran
 * avec le fond d'un élément fixé au bord (≥ 90 % de large, > 10 px de haut,
 * couvrant le point à 4 px du haut ou 3 px du bas), sinon avec le fond de
 * `<body>`/`<html>`. Il garde en mémoire l'élément déjà lu : pour changer de
 * couleur, il faut le remplacer (ici, nouvelle `key` React).
 *
 * Deux bandes fixes, presque hors écran (5 px visibles en haut, 4 px en bas),
 * prennent la couleur de ce qui se trouve sous chaque bord : fond calculé du
 * premier ancêtre opaque (hero sombre, section claire, pied de page…). Un
 * calque plein écran (menu mobile) impose sa couleur par `setChromeColor`.
 * L'en-tête du site (`data-chrome-skip`) est ignoré.
 */
export function ChromeTint() {
  const pathname = usePathname();
  const [tint, setTint] = useState<{ top: string; bottom: string } | null>(
    null,
  );

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const forced = document.documentElement.dataset.chrome;
        const top = forced || colorAt(4);
        const bottom = forced || colorAt(window.innerHeight - 3);
        setTint((prev) =>
          prev && prev.top === top && prev.bottom === bottom
            ? prev
            : { top, bottom },
        );
      });
    };
    update();
    // Après la transition de page et le chargement des images.
    const late = window.setTimeout(update, 600);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener(CHROME_EVENT, update);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener(CHROME_EVENT, update);
    };
  }, [pathname]);

  if (!tint) return null;
  return (
    <>
      <div
        key={`t-${tint.top}`}
        aria-hidden
        data-chrome-skip
        className="pointer-events-none fixed inset-x-0 -top-[7px] z-[60] h-3 lg:hidden"
        style={{ backgroundColor: tint.top }}
      />
      <div
        key={`b-${tint.bottom}`}
        aria-hidden
        data-chrome-skip
        className="pointer-events-none fixed inset-x-0 -bottom-2 z-[60] h-3 lg:hidden"
        style={{ backgroundColor: tint.bottom }}
      />
    </>
  );
}

/**
 * Fond opaque visible au centre de l'écran, à la hauteur `y`. Seuls les
 * éléments presque pleine largeur comptent (sections, cartes larges) : un
 * bouton ou une vignette sous le bord ne teinte pas la barre de Safari.
 */
function colorAt(y: number): string {
  const x = window.innerWidth / 2;
  const minWidth = window.innerWidth * 0.8;
  const stack = document.elementsFromPoint(x, Math.max(0, y));
  const target = stack.find((el) => !el.closest("[data-chrome-skip]"));
  for (let el: Element | null = target ?? null; el; el = el.parentElement) {
    if (el.getBoundingClientRect().width < minWidth) continue;
    const bg = getComputedStyle(el).backgroundColor;
    if (isOpaque(bg)) return bg;
  }
  return getComputedStyle(document.documentElement).backgroundColor;
}

function isOpaque(color: string) {
  if (!color || color === "transparent") return false;
  const alpha = color.match(/rgba?\([^)]*[,/]\s*([\d.]+%?)\s*\)/);
  if (!alpha) return true;
  const a = alpha[1].endsWith("%")
    ? parseFloat(alpha[1]) / 100
    : parseFloat(alpha[1]);
  return a >= 0.9;
}
