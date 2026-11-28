/*
 * IndexNow : signale à Bing, Yandex, Seznam, Naver… (pas Google) que les
 * pages du site ont changé, pour qu'ils les recrawlent vite. Bing alimente
 * aussi les réponses de ChatGPT, Copilot et DuckDuckGo.
 *
 * Usage : npm run seo:indexnow            → toutes les URL du sitemap en ligne
 *         npm run seo:indexnow -- /kobido → seulement ces chemins
 *
 * La clé est publique par nature : elle est servie à la racine du site
 * (public/<clé>.txt) pour prouver que l'on contrôle le domaine.
 * À lancer après un déploiement qui change du contenu (pas à chaque commit).
 */
const host = "horizondessens.fr";
const key = "e9580f8f79355ab3d3bee0ff9769abf9";
const origin = `https://${host}`;

const paths = process.argv.slice(2);
let urls;
if (paths.length) {
  urls = paths.map((p) => new URL(p, origin).href);
} else {
  const xml = await (await fetch(`${origin}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => !u.includes("/images/"));
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `${origin}/${key}.txt`,
    urlList: urls,
  }),
});

console.log(`IndexNow : ${res.status} ${res.statusText} (${urls.length} URL)`);
for (const u of urls) console.log("  " + u);
// 200 = reçu, 202 = reçu (clé en cours de vérification), 403 = clé introuvable.
if (res.status >= 300) process.exit(1);
