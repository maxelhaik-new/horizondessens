# Faire réindexer le site par Google (et Bing)

> 28/11/2026. Le site est en ligne sur horizondessens.fr depuis le 26/11/2026, mais Google affiche encore l'ancien résultat (« Horizon des sens - Massage à Saint-Pierre-des-Corps », favicon vert, Reiki et pierres chaudes).
> **Délai normal** : Google repasse sur un petit site en quelques jours à quelques semaines. On peut l'accélérer, pas le forcer.

## Ce qui est déjà fait (côté site, par Claude)

- Titles, descriptions, canonical, Open Graph, carte X et image de partage sur chaque page (audit du 28/11 : tout est en place, un seul H1 par page).
- `robots.txt` ouvert, `sitemap.xml` (12 pages + images), `noindex` seulement sur les pages techniques.
- Données structurées : `WebSite` (le **nom du site** « Horizon des Sens » affiché par Google au lieu de « horizondessens.fr »), `HealthAndBeautyBusiness`, `Service`, `FAQPage`, `BreadcrumbList`, `Product`.
- Favicon 48 px, icône 512 px, icône Apple (Google exige un multiple de 48 px : OK).
- **28/11** : les anciennes fiches `massage-details?id=N` mènent au soin correspondant (5 Continents, réflexologie, Reiki → Calme et harmonie, sur mesure → Rituel Horizon), les autres et `/massage` à `/reserver` ; `/fidelite` → `/kobido`. L'adresse technique `*.vercel.app` envoie `X-Robots-Tag: noindex` (pas de contenu dupliqué). Date du sitemap mise à jour.
- **IndexNow** (Bing, Yandex… ; Bing alimente aussi ChatGPT, Copilot et DuckDuckGo) : `npm run seo:indexnow` après chaque déploiement qui change du contenu.

## Ce que Maxime doit faire à la main (Google ne propose ni API ni connecteur pour ça)

### Étape 1 — Retrouver ou créer la propriété Search Console (5 min)

La zone DNS contient déjà un enregistrement `google-site-verification=dfDHF5…` : **quelqu'un a déjà une propriété de domaine** `horizondessens.fr` (probablement Élodie, ou l'ancien prestataire Kodoka).

1. Aller sur https://search.google.com/search-console avec le compte Google d'Élodie (celui de sa fiche Google, en principe). Si `horizondessens.fr` apparaît : passer à l'étape 2 et, dans **Paramètres → Utilisateurs et autorisations**, ajouter Maxime en **Propriétaire**.
2. Sinon, avec le compte de Maxime : **Ajouter une propriété → Domaine** → `horizondessens.fr` → Google affiche un enregistrement TXT `google-site-verification=…`.
3. **Envoyer cette valeur à Claude** : il l'ajoute dans la zone OVH via le MCP (TXT à la racine, à côté de l'existant, sans toucher au reste) et recharge la zone. Puis cliquer sur **Valider** (quelques minutes à une heure).

> ✅ **28/11/2026** : TXT `google-site-verification=1Rsc5e2…` (propriété de Maxime) ajouté à la racine via le MCP OVH (id 5452286519), zone rechargée, visible sur 8.8.8.8. **Propriété validée par Maxime le 28/11.** L'ancien code `google-site-verification=dfDHF5VmWRAJlFQWESxU3-tg6bREuxh3K6ozoVbScMU` n'était rattaché à aucun propriétaire (« jeton inutilisé », Maxime seul propriétaire) : **supprimé le 28/11 avec le go de Maxime** (id OVH 5230438146), zone rechargée, SPF et MX vérifiés intacts. Pour le remettre : TXT à la racine avec cette valeur. Prochaine étape : ajouter Élodie dans Search Console (compte Google de sa fiche d'établissement).

### Étape 2 — Envoyer le sitemap (1 min)

Search Console → **Sitemaps** → saisir `sitemap.xml` → Envoyer. S'il y a un ancien sitemap en erreur, le supprimer.

### Étape 3 — Demander l'indexation des pages clés (5 min, le levier le plus rapide)

Barre du haut **« Inspecter n'importe quelle URL »** → coller l'URL → **Demander l'indexation**. Dans cet ordre (Google limite à une dizaine par jour) :

1. `https://horizondessens.fr/`
2. `https://horizondessens.fr/kobido`
3. `https://horizondessens.fr/massage-5-continents`
4. `https://horizondessens.fr/reserver`
5. `https://horizondessens.fr/carte-cadeau`
6. `https://horizondessens.fr/le-salon`
7. `https://horizondessens.fr/contact`
8. `https://horizondessens.fr/massage-calme-et-harmonie`
9. `https://horizondessens.fr/jambes-legeres-reflexologie-plantaire`
10. `https://horizondessens.fr/rituel-horizon`

En général, l'accueil change dans Google sous 1 à 7 jours.

### Étape 4 — Supprimer les anciennes URL qui pourraient rester (facultatif)

Les anciennes URL redirigent (308) : Google les remplacera seul. Si l'une d'elles reste affichée après 3 semaines : **Suppressions → Nouvelle demande** (masque 6 mois). Ne pas l'utiliser sur l'accueil.

### Étape 5 — Bing Webmaster Tools (3 min)

https://www.bing.com/webmasters → **Importer depuis Google Search Console** (une fois l'étape 1 faite). Le sitemap et la vérification sont repris. IndexNow fait le reste.

### Étape 6 — Fiche Google Business Profile (Élodie, essentiel pour le local)

C'est elle qui donne le panneau à droite, la carte et le favicon de la fiche. Voir `strategie-seo.md` §4 P1 : **nouvelle adresse**, horaires, lien du site, **lien de réservation `https://horizondessens.fr/reserver`**, services, photos, avis.

## Les « sitelinks » (les liens sous le résultat, comme Sensoa)

Google les **choisit seul** ; aucune balise ne les impose. Il les montre surtout sur les **recherches de la marque** (« horizon des sens ») et pour un site qu'il comprend bien. Ce qui les favorise, déjà en place : une navigation claire et identique partout (Kobido, 5 Continents, Soins, Le salon, Carte cadeau, Contact), des titles courts et distincts par page, le fil d'Ariane structuré, le nom du site en données structurées.
Ce qui reste à faire : **le temps** (que Google recrawle tout le site, 2 à 6 semaines), des **recherches de la marque** (fiche Google, avis, réseaux qui pointent vers le site) et des liens entrants (annuaire M5C, Facebook, Instagram, SimplyBook, PagesJaunes avec la nouvelle adresse).
Sensoa a aussi un résultat de **page** (« Rituel Kobido 1h - 100 ») : il vient de ses pages par soin. Nous en avons autant, ils apparaîtront de la même façon.

## Suivi

- Dans 1 semaine : Search Console → **Pages** (indexées / non indexées) et **Performances** (requêtes « horizon des sens », « kobido tours »).
- Vérifier le résultat avec une recherche `site:horizondessens.fr`.

## Point du 30/11/2026 (rapport « Pages » de Search Console)

| Motif | Pages | Lecture |
|---|---|---|
| Explorée, actuellement non indexée | 9 | Les nouvelles pages, explorées le 28/11. Normal juste après une refonte : Google les ajoute en quelques jours à quelques semaines. Rien à corriger ; ne pas redemander l'indexation en boucle. |
| Page avec redirection | 5 | Anciennes URL qui redirigent vers les nouvelles : c'est voulu. |
| Page en double sans URL canonique sélectionnée par l'utilisateur | 5 | Probablement d'anciennes URL (`.php`, `?id=N`) vues avant la bascule. Les `.php` redirigent depuis le 30/11 ; le compteur baissera aux prochains passages. |
| Introuvable (404) | 1 | Une ancienne URL. À regarder dans l'exemple donné par Search Console si elle persiste. |

**Données structurées « Fiches de marchand » et « Extraits de produits »** (carte cadeau) : `image`, `description`, `availability`, `shippingDetails` et `hasMerchantReturnPolicy` ajoutés le 30/11. Il restera les avertissements `aggregateRating` / `review` (non critiques) tant qu'il n'y a pas de vrais avis sur le site. Après le déploiement : dans chaque rapport, cliquer sur **Valider la correction**.
