/**
 * Espaces insécables de la typographie française : l'espace avant « : ; ! ? »
 * et à l'intérieur des guillemets ne doit jamais permettre un retour à la
 * ligne (sinon « : venez… » peut commencer une ligne).
 *
 * Appliqué à l'affichage pour les visiteurs seulement (les valeurs stockées
 * et le mode édition gardent les espaces saisies). Les chemins et les liens
 * (`src`, `href`) ne sont jamais modifiés.
 */
const NBSP = "\u00A0";
const SKIP = new Set(["src", "href"]);

function fixString(text: string): string {
  return text.replace(/ ([:;!?»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`);
}

export function frenchSpacing<T>(value: T): T {
  if (typeof value === "string") return fixString(value) as T;
  if (Array.isArray(value)) return value.map(frenchSpacing) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        SKIP.has(k) ? v : frenchSpacing(v),
      ]),
    ) as T;
  }
  return value;
}
