import { ViewTransition, type ReactNode } from "react";

/**
 * Transition entre les pages : un gabarit (`template`) est remonté à chaque
 * navigation, ce qui déclenche les animations `enter` / `exit` du
 * `ViewTransition` (classes `page-in` / `page-out` dans `globals.css`).
 * L'en-tête et le pied de page, dans le layout, ne bougent pas.
 *
 * Depuis le menu mobile (type `menu`, 03/12/2026) : aucune animation de
 * page, le voile du menu fait la transition. Sinon la page, isolée sur son
 * propre calque pendant la transition, passait au-dessus du voile puis
 * réapparaissait en dessous (« l'animation se fait deux fois »).
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ menu: "none", default: "page-in" }}
      exit={{ menu: "none", default: "page-out" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
