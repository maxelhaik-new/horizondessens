/** Événement émis quand une couleur d'interface est imposée ou relâchée. */
export const CHROME_EVENT = "hds-chrome";

/**
 * Impose la couleur de l'interface du navigateur (barre d'état et barre
 * d'outils de Safari 26) le temps qu'un calque plein écran est ouvert, par
 * exemple le menu mobile. `null` = revenir à la couleur lue sous les bords.
 * Le rendu est fait par `ChromeTint` (`src/components/layout/chrome-tint.tsx`).
 */
export function setChromeColor(color: string | null) {
  const root = document.documentElement;
  if (color) root.dataset.chrome = color;
  else delete root.dataset.chrome;
  window.dispatchEvent(new Event(CHROME_EVENT));
}
