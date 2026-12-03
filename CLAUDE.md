# CLAUDE.md — Horizon des Sens

Point d'entrée des agents. Court par choix : **les décisions sont dans [docs/CONTEXTE.md](docs/CONTEXTE.md) §13 (elles priment), ce qui reste à faire dans §15, l'historique dans `git log`**. L'ancien CLAUDE.md détaillé (journal daté jusqu'au 03/12/2026) est dans l'historique Git (`git show 7c2b9e0:CLAUDE.md`).

## Le projet

Site vitrine **horizondessens.fr** d'**Élodie Poirier**, masseuse bien-être, marque **« Horizon des Sens »** (S majuscule). Spécialité **Kobido**, plus une courte carte de massages (5 Continents, Calme et harmonie, Jambes légères, Rituel Horizon). Salon : 9 Quai des Maisons Blanches, 37540 Saint-Cyr-sur-Loire, dans le cabinet **Sensoa**, **salon concurrent** (aucun texte repris ; images Sensoa seulement si Maxime les valide).

- **Interlocuteur** : Maxime, designer et développeur du site. Échanges **en français**, contenus en français, **vouvoiement**, formulations neutres en genre.
- **Site en ligne** depuis le 26/11/2026 (Vercel). Paiement des cartes cadeaux en **Stripe live** depuis le 27/11.

## Règles de travail

- **Pousser seulement quand Maxime le demande.** Un push sur `main` **déploie la production** (Vercel relié au dépôt). Commit : seulement sur demande.
- **Dépôt GitHub public** (`maxelhaik-new/horizondessens`) : aucun secret dans le code ni la doc. Secrets dans `.env.local` (ignoré) et sur Vercel.
- **Base Supabase commune au local et à la production** : publier depuis `/admin` en local publie pour de vrai. Les tests ne publient jamais.
- **SimplyBook** : aucune réservation, client ou réglage créé, modifié ou annulé sans l'accord explicite de Maxime. L'API **admin** sert seulement à des opérations ponctuelles de l'agent : jamais dans l'app ni sur Vercel.
- **DNS (OVH)** : montrer chaque modification à Maxime avant de l'appliquer ; ne jamais toucher à la racine (MX, SPF, A) ni à la messagerie d'Élodie sans son accord ; recharger la zone après chaque modification.
- **Stripe live** : les clés live ne passent jamais par la conversation (Maxime les pose dans Vercel).
- **Poser des questions** plutôt que supposer (AskUserQuestion marche bien). **Ne rien anticiper** : pas de livrable que Maxime n'a pas demandé.
- **Délégation** : proposer de confier les tâches mécaniques (extraction, compression, édition en masse) à un sous-agent Sonnet, **avec l'accord de Maxime**.
- **Impeccable** : seulement pour le polish, l'audit, la critique, l'adaptation et la rédaction de DESIGN.md a posteriori. Jamais `shape` ni new-work.
- **Tests mobiles** : iPhone 18 Pro uniquement (simulateur et Playwright).
- **Tenir la doc à jour, sans journal** : à la fin d'une étape, corriger la section concernée de ce fichier (état, piège, convention), reporter les décisions dans CONTEXTE.md §13 et cocher §15. Pas de nouvelle section datée ici : le détail va dans le message de commit.

## Services et accès

| Service | Repères |
|---|---|
| Vercel | Projet `horizondessens` (équipe `max-00e6`). CLI liée (`npx vercel@latest`, dossier `.vercel/`) : `env ls/add/pull`, `ls`. Supprimer une variable exige `--confirm-name` (accord humain). |
| Supabase | Projet `vlpevjffaqzvksjfknhk`, MCP déclaré dans `.mcp.json`. Mini-CMS (Postgres, Storage `cms-media`, Auth). Migrations dans `supabase/migrations/` (pas de CLI Supabase). Écritures via le MCP : demander à Maxime si refusées. |
| SimplyBook | `horizondessens.simplybook.it`, agenda d'Élodie. Le site n'utilise que l'**API REST publique** (`SIMPLYBOOK_API_*`). Prestations « 2026 » : IDs 25 à 30. Doc : [docs/simplybook/](docs/simplybook/README.md) (ne jamais inventer un endpoint). |
| Stripe | Compte d'Élodie, mode live en production. MCP Stripe en portée **locale** (`~/.claude.json`, clé de test), hors dépôt. |
| Resend | Domaine `horizondessens.fr` vérifié, expéditeur `contact@horizondessens.fr`. Sert aussi de SMTP à Supabase Auth. MCP dans `.mcp.json`. |
| OVH | MCP `ovh-domain` (`.mcp.json`). Zone sauvegardée dans `docs/dns/`. |
| Google | Search Console validée, fiche Google Business mise à jour le 30/11 ([docs/seo/](docs/seo/strategie-seo.md)). Fiche : via Claude in Chrome avec la session de Maxime, chaque modification montrée avant. |

## Documents

| Fichier | Contenu |
|---|---|
| [docs/CONTEXTE.md](docs/CONTEXTE.md) | Synthèse : acteurs, offre, positionnement, Sensoa (§14). **§13 décisions**, **§15 checklist de production**. |
| [PRODUCT.md](PRODUCT.md) / [DESIGN.md](DESIGN.md) | Vérité produit (lue par impeccable) / système de design tel qu'implémenté (statut provisoire, à régénérer quand le design change). |
| [docs/cms.md](docs/cms.md), [docs/cms-soins-conception.md](docs/cms-soins-conception.md) | Mini-CMS et admin des soins : principe, tables, ajout d'un éditeur, guide d'Élodie. |
| [docs/simplybook/](docs/simplybook/README.md) | API, spécifications OpenAPI, prestations 2026 et réglages restants. |
| [docs/seo/](docs/seo/strategie-seo.md) | Stratégie, indexation Google, fiche Google (avant/après). |
| [docs/bascule-domaine.md](docs/bascule-domaine.md), [docs/resend-mise-en-production.md](docs/resend-mise-en-production.md) | Bascule DNS (faite le 26/11, retour arrière décrit) et e-mails. |
| [docs/contenu/](docs/contenu/plan-du-site.md), [docs/site-actuel.md](docs/site-actuel.md) | Plan du site, contenus d'origine, ancien site (ne pas le re-visiter). |
| [docs/questions-elodie-rdv.md](docs/questions-elodie-rdv.md) | Questions et réponses d'Élodie. |
| `references/sensoa/`, `serelin/`, `serelin components/`, `components/` | Références d'inspiration **locales** (ignorées par Git) : Sensoa (idées seulement), template Serelin et menu à voiles. Ne jamais copier leur code, textes ni images. |
| `assets/` | Originaux haute définition (images validées, logo, carte cadeau, scripts Python d'incrustation). Les versions web sont dans `public/images/` (inventaire et crédits : `public/images/README.md`). |

## Stack et architecture

> ⚠️ **Next.js 16.4** (App Router, Turbopack, `cacheComponents`, `partialPrefetching`) : API différentes de l'habitude. Lire `AGENTS.md` et `node_modules/next/dist/docs/` avant d'écrire du code Next.

React 19.3, TypeScript strict, Tailwind 4.3 (tokens dans le `@theme` de `src/app/globals.css`), `motion` (`motion/react`), Lenis. Hébergement Vercel.

| Où | Quoi |
|---|---|
| `src/app/` | Pages. Accueil, `/kobido` (sur mesure), `/massage-5-continents` (sur mesure), 3 pages de soin au gabarit commun, `/le-salon`, `/carte-cadeau` (+ `commander`, `merci`, `pdf`, `paiement-interrompu`), `/reserver` (« Soins et tarifs »), `/contact`, pages légales, `/admin`, `api/stripe/webhook`. `template.tsx` = transition entre pages. |
| `src/components/<page>/` | Sections par page (`home/`, `kobido/`, `five-continents/`, `service-page/`, `salon/`, `gift-card/`, `booking/`, `contact/`, `legal/`). Une section = un composant serveur qui lit `getContents`. |
| `src/components/layout/` | `header` (pilule ; masquable sur mobile), `mobile-menu` (voiles courbes, sous-panneau « Soins »), `footer`, `chrome-tint` (teinte de Safari), `announcement-popup`, `cookie-banner`, `site-nav` (contexte des menus). |
| `src/components/ui/`, `motion/` | `ButtonLink`/`RemixButton`/`buttonClass`, `Price`, `Rail`, `Eyebrow`, `SectionHeading`… ; `SplitWords`, `Reveal`, `RevealImage`, `InView`, `SmoothScroll`, `details-motion`, `anchor-scroll`. |
| `src/content/` | Couche contenu : `registry.ts` (clés éditables, `maxLength`, ratios), `defaults.ts`, `get-content.ts` (`getContents` + `edit()`), `store.ts` (lecture Supabase), `validate.ts`, `typography.ts` (`frenchSpacing`). |
| `src/cms/` | Éditeur en place (client), actions serveur, `catalog/` (admin des soins). Doc : `docs/cms.md`. |
| `src/services/` | Soins : `local-services.ts` (noms, durées, prix, `simplybookId`), `pages.ts` (`servicePages`, `servicePath`, `bookingAnchor`), `catalog/` (`getCatalog`, prix promo et visibilité publiés depuis le CMS). `getServices()` = soins visibles. |
| `src/lib/` | `site.ts` (coordonnées, horaires, `site.legal`), `navigation.ts` (routes, menus), `seo.ts` (`pageMetadata`, `siteGraph`, sitemap), `simplybook/`, `booking/`, `gift-card/` (Stripe, PDF pdf-lib, e-mails), `resend.ts`, `email-style.ts`, `supabase/`. |
| `src/proxy.ts`, `next.config.ts` | Session Supabase sur `/admin`, redirections des anciennes URL (PHP, `massage-details?id=N`), `noindex` sur `*.vercel.app`. |
| `scripts/` | `brand-assets.mjs` (logo vectorisé, icônes, images de partage, e-mails), `gift-card-*.mts` (exemples et carte imprimable), `simplybook-services.mjs`, `indexnow.mjs`, `check-content.ts`. |

### Commandes

- `npm run dev` · `build` (lance `content:check` avant) · `start` · `lint` · `typecheck` · `format`.
- Tests : `test:unit` (catalogue), `test:cms` (intégration Supabase, clé secrète locale), `test:catalogue` (Playwright, serveur `npm run dev` lancé, brouillons `catalog.*` mis de côté puis restaurés), `test:mobile` (Playwright WebKit iPhone 18 Pro, serveur sur le port 3000 ou `BASE_URL`). WebKit absent du disque : `npx playwright install webkit`.
- `assets:brand`, `supabase:templates`, `simplybook:services` (lecture seule), `seo:indexnow`.
- Serveurs (`.claude/launch.json`) : `dev` (3000), `start-cms` (3005), `prod-local` (build + start, 3010), `start-3012` (start sur le build existant).

## Conventions

**Contenu et CMS**
- Aucun texte ni image éditable en dur dans un composant : tout passe par une clé du registre (`registry.ts` + `defaults.ts`) et `{...c.edit("clé")}` sur l'élément qui ne contient **que** la valeur (sinon l'envelopper d'un `<span>`). Texte en plusieurs `<p>` : `c.edit(clé, i, "para")`.
- Pas de clé pour les metas, menus, liens, libellés d'interface, ni pour les noms, durées et prix des soins (`local-services.ts` + catalogue).
- Prix, promos, visibilité et annonce : admin des soins (`/reserver` en mode édition), clés réservées `catalog.*`.
- Le HTML public ne contient aucun `data-cms*` (marqueurs vides pour les visiteurs). Éléments réservés au mode édition : `hidden` + `data-cms-only` ; masqués en mode édition : `data-cms-hide`.

**Nouvelle page** : `pageMetadata()`, entrée dans `indexedPages` (`seo.ts`), `opengraph-image.jpg` + `.alt.txt` dans son dossier (ligne dans `brand-assets.mjs`), `breadcrumbJsonLd()`. **Nouveau soin** : entrée dans `servicePages`, `...servicePageFields("<slug>")` dans le registre, valeurs dans `defaults.ts`, `src/app/<url>/page.tsx`, ligne dans `indexedPages` et dans `brand-assets.mjs`.

**Design**
- Polices par tokens uniquement (`--font-serif` Sorts Mill Goudy, `--font-sans` Source Sans 3 à +10 %, `--font-logo`). Logo : « horizon des sens » en Goudy italique minuscule + symbole soleil (`LogoWordmark`), choix temporaire de Maxime. Exceptions hors navigateur : e-mails (`email-style.ts`) et PDF (`gift-card/pdf.ts`).
- Boutons : toujours `ButtonLink` / `RemixButton` / `buttonClass()`. `soft` par défaut, `light` sur photo ou fond sombre, `primary` (noir) au plus une fois par page hors actions qui engagent.
- Images : jamais deux fois la même sur une page ; massages illustrés par les images Midjourney (sujet fidèle au soin : Kobido = visage) ; Unsplash et photos du salon pour le lieu ; aucune image Sensoa où l'on voit une masseuse ou une personne massée.
- **Mobile** (390 × 844) : texte des sections porteuses 15 px, secondaire 13 px, étiquettes 11 px en capitales, titres de section 28–32 px, titres de carte 22–26 px ; retirer le superflu plutôt que rapetisser ; une section ≤ 1 écran ; champs de formulaire ≥ 16 px ; cibles ≥ 44 px ; pas de barre d'action flottante ; desktop inchangé. Patrons : `max-md:` ; `contents md:flex` + `max-md:order-last` pour réordonner ; `max-md:sr-only` ; `Rail` pour les collections ; `eyebrowAsLabel`.
- Animations : un moment fort par page, `prefers-reduced-motion` respecté partout, contenu au-dessus de la ligne de flottaison animé en CSS (pas de dépendance au JS).

## Pièges connus

- **CSS hors `@layer`** dans `globals.css` : peut être supprimé au build (règles globales, listes de sélecteurs `::view-transition-*`). Les mettre dans `@layer base` et vérifier le CSS généré dans `.next/static/chunks/*.css`.
- **Cache du CMS** : contenu publié en `"use cache"` + tag `cms-content`. Aucune fonction `"use cache"` dans le chemin du mode édition. Une écriture SQL directe n'invalide pas le cache : redéployer ou publier depuis `/admin`.
- `tailwind-merge` est étendu aux utilitaires typo (`text-h2`, `text-eyebrow`…) dans `src/lib/cn.ts` ; en ajouter un nouveau = l'y déclarer.
- **SimplyBook** : ne pas utiliser `/public/booking/validate-time` (renvoie « libre » pour n'importe quelle heure). Le navigateur n'envoie jamais d'ID SimplyBook (liste blanche `src/lib/booking/options.ts`).
- **Safari 26 (iOS)** ignore `theme-color` : il teinte barre d'état et barre d'outils avec le fond d'un élément fixé au bord, et le garde en mémoire. `ChromeTint` le gère (éléments ≥ 80 % de large seulement, `setChromeColor` pour le menu). **Aucun élément fixe ne doit toucher le bord bas de l'écran.** La barre de Safari ne se réduit que sur un vrai geste : impossible de la réduire par le code (testé le 03/12).
- **Transitions de page** (`template.tsx`, View Transitions) : la page passe sur son propre calque, au-dessus du reste. L'en-tête et le menu ont donc leur propre nom (`site-header`, `mobile-menu`) sans image figée, et les liens du menu mobile portent `transitionTypes={["menu"]}` (pas de fondu de page : le voile fait la transition).
- Le menu mobile bloque le défilement par `overflow: hidden` sur `<html>` (`header.tsx`).
- Une image de grille qui doit déborder (`-mr-5`) ne doit pas avoir `w-full` sur mobile. `aria-label` seulement sur un titre `h1`–`h6` (`SplitWords`).
- **Simulateur iOS** : utiliser `http://127.0.0.1:<port>` (pas `localhost`) et un **build** (`prod-local` ou `start-3012`) : le serveur de dev bloque ses ressources pour `127.0.0.1`. Ajouter `?v=N` pour éviter le cache. Un glissement rapide parti du bas de l'écran ouvre la vue des onglets (partir de y ≤ 650 pt). Les captures ont parfois un temps de retard.
- Vercel peut mettre une IP sous « challenge » (403) après des dizaines de requêtes rapides : ralentir.
- `next dev` réécrit le bloc de `AGENTS.md` : ne pas s'en inquiéter.

## État au 03/12/2026

- **En ligne** : toutes les pages, module de réservation SimplyBook sur chaque page de soin, cartes cadeaux Stripe live (PDF + e-mails), mini-CMS et admin des soins, passes mobiles complètes, anti-spam du formulaire de contact.
- **Publié dans le CMS** : Jambes légères à 130 € sans promo ; annonce `catalog.banner` éteinte. Les cartes cadeaux sont toujours vendues au prix normal (aucune remise possible sur les cartes : une annonce ne doit pas en promettre).
- **Temporaire** : onglet d'essais typographiques « Aa » (visible en mode édition seulement) et polices d'essai, à retirer quand les choix seront arrêtés (licence de Squatina non confirmée, dépôt public).
- **Critique mobile du 03/12 (soir, `/impeccable critique`, 25/36)**, corrigé dans la foulée à la demande de Maxime (non commité, non déployé) :
  - **horaires** alignés sur l'agenda SimplyBook (relevé : départs de 9h à 17h, lundi–samedi) : `site.hours` = « Rendez-vous de 9h à 17h », JSON-LD 09:00–18:15 (un soin d'1h15 à 17h). ⚠️ La **fiche Google** affiche encore 9h30–11h / 13h30–17h : à mettre à jour (avec Maxime) ;
  - **calendrier** : mois retiré des cases (il est dans l'en-tête, « décembre – janvier 2027 » si la période change de mois), jours de la semaine en 12 px, flèches 44 px ;
  - textes mobiles des pages de soin, du Kobido et du 5 Continents de 14 → 15 px ; ressentis du Kobido en une colonne (numéro à gauche, 15 px) au lieu de 2 × 2 en 13 px ; **une seule FAQ** : celle de l'accueil reprend le modèle en lignes et serif italique des pages de soin ;
  - **abonnement** : « Demander l'abonnement » (accueil et Kobido) → `contactRequestHref("abonnement")` = `/contact?demande=abonnement#ecrire`, qui coche « Kobido » et préremplit le message (lu dans le navigateur, page statique) ;
  - accueil : accroche du hero qui nomme le Kobido et le 5 Continents, titre des soins « Visage ou corps, une même attention » (au lieu de « Quatre soins » au-dessus de 5 lignes). **À relire par Élodie.**
  - **Restent de la critique** : chemin mobile vers un créneau (lignes de l'accueil et de `/reserver` qui mènent en haut de la page du soin, hero vers `/reserver`), composition « image étroite à fond perdu » répétée 9 fois avec des colonnes de 140–215 px, menu mobile redondant (Kobido et 5 Continents à deux niveaux, pas d'état actif), liens de 21 px de haut (contact, `/reserver`, carte cadeau), pied de page en 12 px / 40 px. Photo du hero du salon à vérifier (personne allongée ?).
  - Config `start-3020` ajoutée à `.claude/launch.json` (`next start` sur le build existant).
- **À faire** (détail dans CONTEXTE.md §15) : validations d'Élodie (textes, parcours, carte cadeau, infos légales, médiateur, nouveau SIRET, stationnement) ; réglages SimplyBook (temps de pause, agenda, adresse, prestations legacy, e-mails) puis réservation test ; achat réel + remboursement Stripe ; clés Resend et Stripe de test à régénérer, jeton Supabase `sbp_…` à révoquer, inscriptions publiques Supabase à couper ; retirer l'adresse de Maxime de `CONTACT_TO_EMAIL` ; compte éditeur et prise en main d'Élodie ; test sur un vrai iPhone.
