/*
 * Filtres anti-spam du formulaire de contact (voir actions.ts).
 * Deux familles :
 * - signaux de robot (pot de miel, envoi trop rapide ou sans JavaScript,
 *   nom qui contient une adresse web, démarchage SEO) : le message est
 *   écarté sans le dire, pour ne rien apprendre aux robots ;
 * - liens dans le message : refus visible, la personne peut les retirer.
 * Chaque message écarté laisse une ligne `[contact] écarté` dans les journaux
 * Vercel (motif et domaine de l'e-mail seulement), pour repérer un faux
 * positif.
 */

/** Durée minimale de remplissage, en millisecondes. */
export const MIN_FILL_MS = 3000;

const URL_RE = /https?:\/\/|www\.|\[url|<a\s/i;
const NAME_RE = /https?:|:\/\/|www\.|[/@<>:]/i;
const SALES_RE =
  /\b(backlinks?|netlinking|relinking|liens? sponsoris|guest ?post|r[ée]f[ée]rencement (naturel|google)|premi[èe]re page de google|seo|crypto|bitcoin|casino|forex)\b/i;

export type SpamReason =
  | "pot-de-miel"
  | "sans-js"
  | "trop-rapide"
  | "nom-suspect"
  | "demarchage"
  | "robot";

/** Signal de robot : renvoie le motif, ou null si le message semble humain. */
export function botSignal(input: {
  honeypot: string;
  elapsed: string;
  name: string;
  message: string;
}): SpamReason | null {
  if (input.honeypot) return "pot-de-miel";
  const elapsed = Number(input.elapsed);
  if (!input.elapsed || !Number.isFinite(elapsed)) return "sans-js";
  if (elapsed < MIN_FILL_MS) return "trop-rapide";
  if (NAME_RE.test(input.name)) return "nom-suspect";
  if (SALES_RE.test(input.message) || SALES_RE.test(input.name))
    return "demarchage";
  return null;
}

/** Le message contient-il un lien ? */
export const hasLink = (text: string) => URL_RE.test(text);

export function logDiscarded(reason: SpamReason, email: string) {
  const domain = email.split("@")[1] ?? "?";
  console.warn(`[contact] écarté : ${reason} (domaine ${domain})`);
}
