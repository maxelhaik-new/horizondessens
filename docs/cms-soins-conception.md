# Admin des soins : prix, durées, promos, visibilité

> **Conception du 02/12/2026, développée le 02/12/2026.** Écarts avec cette proposition et réponses aux questions : section 0 ci-dessous. Guide d'usage : `docs/cms.md` (« Soins et tarifs »).

## 0. Ce qui a été développé (écarts avec la proposition)

- **Interface dans `/reserver`** en mode édition, et non dans un panneau latéral.
- **Annonce en popup** sur une page choisie (remplace le bandeau de tout le site, demande de Maxime du 02/12). Elle se règle en tête de `/reserver`.
- **Pas de nouvelles tables** : les réglages sont des valeurs du CMS sous des clés `catalog.*` (`cms_content`, `cms_drafts`, `cms_revisions`). Brouillons, « Publier », historique et RLS sont ceux du CMS, sans migration. La validation est faite par le code (`src/services/catalog/model.ts`).
- **Ancres** : on garde `#reserver-<minutes>` (les durées d'un soin restent uniques, c'est contrôlé), au lieu de passer à l'ID SimplyBook.
- **Pas de dates** : promo et bandeau s'allument et s'éteignent à la main, donc pas de tâche Cron.
- **Réponses de Maxime** (§8) : 1. promo et carte cadeau : non tranché → carte au **prix normal** ; 2. durée **bloquée** ; 3. **redirection** ; 4. **à la main** ; 5. **ligne calculée**.

>
> **Périmètre** :
> - modifier le prix et la durée des soins existants ;
> - mettre un prix en promotion et afficher un bandeau ;
> - masquer ou afficher un soin.
>
> **Hors périmètre** : ajouter un soin, car il faudrait une page et une prestation SimplyBook en plus.

## 1. Constat : où vivent les soins aujourd'hui

- **Source** : `src/services/local-services.ts`, en dur dans le code. On y trouve le nom, les durées, les prix et l'ID SimplyBook de chaque durée.
- **Accès** : `getServices()` est censé être le seul point d'accès, mais **quatre fichiers le contournent** :

  | Fichier | Ce qu'il lit directement |
  |---|---|
  | `src/services/pages.ts` | `soinsNav`, calculé au chargement à partir de `localServices`. Il est importé par des composants **client** : menu mobile, sous-menu « Soins », pied de page. |
  | `src/lib/seo.ts` | Le catalogue JSON-LD lit `localServices`. Le `priceRange` « 100 € – 135 € » est écrit en dur. |
  | `src/lib/navigation.ts` | `featuredSoins` : Kobido et 5 Continents ont leur propre lien dans le menu. |
  | `src/content/defaults.ts` | Des prix écrits dans les textes de contenu (CMS) : « 90 € la séance », « au lieu de 100 € ». |

- **SimplyBook** : chaque durée correspond à une prestation SimplyBook « 2026 ».
  - C'est **SimplyBook** qui calcule les créneaux, d'après la durée qu'il connaît.
  - L'API publique renvoie cette durée (`GET /public/services`, champ `duration`).

## 2. Principe retenu

Un **catalogue des soins** est stocké dans Supabase. Il est lu par **un seul module serveur** et édité depuis le **mode édition existant**, avec le même geste que pour les textes : un brouillon, l'aperçu sur le vrai site, puis « Publier ».

- **Un seul modèle mental pour Élodie** : tout ce qu'elle change reste en brouillon jusqu'à « Publier ». Elle voit le prix barré et le bandeau sur le vrai site avant que les visiteurs les voient.
- **Même base pour le local et la production** : on garde la règle actuelle du CMS.
- **Les données locales restent le filet de sécurité** : si Supabase ne répond pas, le site affiche `local-services.ts`, comme `defaults.ts` le fait pour les textes.

### Répartition : ce qui va en base, ce qui reste dans le code

| Reste dans le code (structure) | Va en base (éditable) |
|---|---|
| Slug, URL de la page, page sur mesure ou gabarit, badge M5C | **Visibilité** du soin |
| Nom du soin (SEO, H1, menus) | **Ordre d'affichage** (optionnel) |
| Les **variantes** existantes et leur **ID SimplyBook** (une variante = une prestation SimplyBook) | Par variante : **prix**, **durée**, **visibilité**, **promo** (prix promo, actif, date de fin facultative) |
| Remise de l'abonnement (−10 €) | **Bandeau** : actif, texte, lien, date de fin facultative |

On ne peut pas créer de variante depuis l'admin. Une nouvelle durée demande une nouvelle prestation SimplyBook : c'est le même cas que « ajouter un soin ».

### Tables Supabase

Les tables suivent la même logique que `cms_content` / `cms_drafts` :

- `catalog_services` : `slug` (clé), `visible`, `position`.
- `catalog_variants` : `simplybook_id` (clé, **identité stable**), `service_slug`, `duration_minutes`, `price_cents`, `visible`, `promo_price_cents`, `promo_active`, `promo_ends_at`.
- `catalog_banner` : une seule ligne, avec `active`, `text` (90 caractères au maximum), `link` (au choix parmi les pages du site), `ends_at`.
- **Brouillons** : le plus simple est de réutiliser `cms_drafts` avec des clés réservées (`catalog.variant.28`, `catalog.service.kobido`, `catalog.banner`). Ainsi :
  - la barre basse les liste déjà ;
  - « Annuler tout » et « Publier » marchent sans rien ajouter ;
  - `cms_publish()` est étendue pour recopier ces clés dans les tables du catalogue ;
  - l'historique des prix se garde dans `cms_revisions`.
- **Sécurité** :
  - RLS identique au CMS : lecture publique des tables publiées, écriture réservée à `is_cms_editor()` ;
  - aucune clé secrète.

## 3. Le code : un objet `Catalog`, un seul point d'entrée

- Un module `src/services/catalog.ts` (serveur) fournit `getCatalog()`.
  - Il met le résultat en cache (`"use cache"`, `cacheTag("catalog")`), invalidé à la publication.
  - En mode édition, il lit les brouillons directement, sans fonction en cache. C'est le même schéma que `store.ts`.
- Il renvoie des objets riches, pas des données brutes. Le calcul se fait **une seule fois** ; les composants se contentent d'afficher.

```
Catalog
  services(): Service[]             // visibles seulement, dans l'ordre
  all(): Service[]                  // y compris masqués (admin)
  get(slug): Service | undefined    // undefined si masqué
  banner(): Banner | null           // null si inactif ou expiré
  priceRange(): [min, max]          // pour le JSON-LD

Service
  slug, name, path, visible
  variants(): Variant[]             // visibles seulement
  fromPrice(): Price                // « à partir de », promo comprise

Variant
  simplybookId, durationMinutes
  price: Price

Price
  regular, current                  // current = promo active, sinon regular
  onPromo, promoEndsAt
```

- Un composant d'affichage unique, `<PriceTag price>`, affiche le prix barré et le prix promo, avec un texte accessible (« 135 €, en promotion à 115 € »). Toutes les mentions de prix du site passent par lui.
- `getServices()` et `getService()` restent en place et deviennent de simples raccourcis vers `getCatalog()`. Les composants actuels continuent donc de fonctionner.
- **Le menu** : `soinsNav` ne peut plus être une constante. Le layout serveur lit le catalogue et passe la liste des soins visibles aux menus client (en-tête, menu mobile, sous-menu, pied de page). `featuredSoins` devient un attribut du soin (`featured`, dans le code), filtré par la visibilité.

## 4. Ce que chaque changement met à jour

### Masquer un soin

Il disparaît de **tous** ces endroits :

| Endroit | Effet |
|---|---|
| Menu desktop | Sous-menu « Soins » et lien direct s'il en a un |
| Menu mobile | Retiré |
| Pied de page | Retiré |
| Accueil | Sa carte de soin ; et la section dédiée pour le Kobido (focus) et le 5 Continents |
| `/reserver` | Retiré |
| Sitemap | Retiré |
| JSON-LD | Retiré du catalogue d'offres ; le `priceRange` est recalculé |
| Prix des CGV | Retiré |
| Cartes cadeaux | Retiré de la liste « soins possibles ». Si plus aucun soin n'existe dans une durée, la carte de cette durée disparaît. |
| Module de réservation | La liste blanche (`options.ts`) refuse ses créneaux |

- **Sa page** renvoie une **redirection temporaire (307) vers `/reserver`**, et non une 404 : on garde le référencement le jour où le soin revient. En mode édition, la page reste visible, avec une mention « Soin masqué ».
- **Masquer une seule durée** (par exemple le Kobido 1h) se fait avec la même règle, au niveau de la variante.

### Changer un prix

Le nouveau prix s'applique partout où le prix apparaît :
- hero du soin ;
- module de réservation ;
- `/reserver` ;
- cartes de l'accueil ;
- prix des cartes cadeaux (le plus bas de la durée) ;
- CGV ;
- JSON-LD (offres et `priceRange`).

Le **prix de l'abonnement** est calculé (prix − 10 €).

### Changer une durée

C'est le seul point délicat. Les créneaux sont calculés par SimplyBook, qui ne connaît pas notre durée.

- **Proposition** : à l'enregistrement, l'admin lit la durée de la prestation SimplyBook liée (API publique, sans risque).
  - Si les deux durées diffèrent, un message bloque : « Changez d'abord la durée de la prestation dans SimplyBook ». Il est accompagné du lien vers la prestation.
  - On évite ainsi un site qui affiche 1h30 pour un créneau de 1h15.
- L'ancre `#reserver-75` et l'identifiant `kobido-75` du module dépendent aujourd'hui de la durée. Ils passeront à l'ID SimplyBook (`#reserver-26`), qui est stable. Les anciens liens resteront acceptés.

### Promo

- On l'active **par variante** : prix promo, interrupteur, date de fin facultative.
- Le prix barré et le prix promo apparaissent partout où le prix s'affiche. Le JSON-LD donne le prix promo avec `priceValidUntil`.
- **Bandeau** :
  - un ruban fin en haut de toutes les pages, au-dessus de l'en-tête flottant ;
  - texte et lien choisis dans l'admin ;
  - le visiteur peut le fermer (souvenir pour la session) ;
  - il est masqué dans le module de réservation, pour ne pas distraire au moment de réserver.
- Le bandeau et la promo s'activent **séparément** : on peut annoncer une nouveauté sans promo, ou faire une promo discrète sans bandeau.
- **Dates de fin** : le site est statique, donc une promo ne s'éteint pas toute seule à minuit. Une **tâche Vercel Cron** (toutes les heures) invalide le cache du catalogue. Sans cette tâche, il faudrait éteindre la promo à la main.

## 5. Interface admin : « Soins et tarifs »

- Un bouton **« Soins et tarifs »** dans la barre du mode édition ouvre un **panneau latéral**, sur le modèle du panneau photo. On l'ouvre aussi en cliquant sur n'importe quel prix du site, et il se place alors sur le bon soin.
- Contenu du panneau, une carte par soin :

```
Kobido                                   [● visible]
  1h       100 €     Promo [ 90 € ] [○]
  1h15     120 €     Promo [    ] [○]
──────────────────────────────────────────
Massage des 5 Continents                 [● visible]
  1h15     135 €     Promo [115 €] [●]  jusqu'au [31/12]
──────────────────────────────────────────
Bandeau                                  [● actif]
  « Décembre : le 5 Continents à 115 € »   → page du 5 Continents
  jusqu'au [31/12]
```

- **Comportement** :
  - Les prix se saisissent en euros entiers, avec un contrôle de cohérence : le prix promo doit être inférieur au prix normal.
  - La durée se modifie au clic, avec le contrôle SimplyBook décrit plus haut.
  - Chaque changement apparaît dans la barre des brouillons (« Kobido 1h : 100 € → 90 € »), avec « Aperçu », « Publier » et « Rétablir ».
- **Garde-fous** :
  - On ne peut pas masquer le dernier soin visible.
  - Avant de publier le masquage d'un soin, une confirmation rappelle ce qui va disparaître (page, menu, carte cadeau…).

## 6. Prix écrits dans les textes

« 90 € la séance » et « au lieu de 100 € » sont dans des textes éditables (`home.offers.*`, `kobido.reserver.cure`). Ils ne suivraient pas un changement de prix.

- **Proposition** : retirer les montants de ces textes et afficher, à côté, une ligne de prix calculée (« 6 séances par an · 90 € la séance au lieu de 100 € »).
- **Alternative** : des balises dans le texte (`{prix:kobido-60}`), plus souples mais plus fragiles à la saisie.
- Rappel hors site : la **fiche Google** affiche aussi les prix des services. Elle se met à jour à la main.

## 7. Découpage en étapes (le moment venu)

1. Tables et migration, `Catalog` lu depuis Supabase avec repli local. Tous les accès directs (§1) passent par lui. Le site ne change pas visuellement.
2. Visibilité partout (menus en props, redirection, sitemap, JSON-LD, cartes cadeaux, module).
3. Panneau « Soins et tarifs » (prix, durée avec contrôle SimplyBook, visibilité) sur les brouillons du CMS.
4. Promo, `<PriceTag>` et bandeau, puis tâche Cron.
5. Prix retirés des textes. Mise à jour de `test:cms`, des tests mobiles et de `docs/cms.md`.

## 8. Questions pour Maxime

1. **Promo et cartes cadeaux** : une carte cadeau achetée pendant une promo est-elle vendue au prix promo ou au prix normal ? *Proposition : prix normal (la carte vaut une séance, pas un montant).*
2. **Durée** : on bloque si elle diffère de SimplyBook (proposition), ou on se contente d'un avertissement ?
3. **Page d'un soin masqué** : redirection vers `/reserver` (proposition), ou page conservée mais sans bouton de réservation ?
4. **Dates de fin automatiques** (tâche Cron), ou promos allumées et éteintes à la main ?
5. **Prix dans les textes** : ligne calculée (proposition) ou balises ?
