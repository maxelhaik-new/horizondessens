import path from "node:path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Racine explicite : un package-lock.json traîne dans ~/Documents.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Polices, fond du recto et logo du PDF des cartes cadeaux, lus à l'exécution.
  outputFileTracingIncludes: {
    "/carte-cadeau/merci": ["./src/lib/gift-card/assets/**/*"],
    "/carte-cadeau/pdf": ["./src/lib/gift-card/assets/**/*"],
    "/api/stripe/webhook": ["./src/lib/gift-card/assets/**/*"],
  },
  images: {
    // Photos remplacées depuis le CMS (bucket Supabase public).
    remotePatterns: [
      new URL(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://vlpevjffaqzvksjfknhk.supabase.co"}/storage/v1/object/public/**`,
      ),
    ],
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  // Polices des e-mails (src/lib/email-style.ts) : chargées depuis une autre
  // origine (messagerie), elles exigent un en-tête CORS.
  async headers() {
    return [
      {
        source: "/fonts/email/:file*",
        headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
      },
      // Adresses techniques Vercel (*.vercel.app) : même contenu que
      // horizondessens.fr, à ne jamais indexer (contenu dupliqué). Le vrai
      // domaine n'est pas concerné. Voir docs/seo/strategie-seo.md §5.
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<host>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // Anciennes URL du site PHP → nouvelles pages (308, conserve le SEO).
  // Voir docs/contenu/plan-du-site.md §4.
  async redirects() {
    return [
      { source: "/index", destination: "/", permanent: true },
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      // Ancienne liste des massages → page des soins et tarifs. Les fiches
      // `/massage-details?id=N` sont redirigées par `src/proxy.ts` (URL propre,
      // sans le paramètre `id`).
      { source: "/massage", destination: "/reserver", permanent: true },
      {
        source: "/carte_cadeau",
        destination: "/carte-cadeau",
        permanent: true,
      },
      { source: "/fidelite", destination: "/kobido", permanent: true },
      { source: "/about-us", destination: "/le-salon", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/rdv", destination: "/reserver", permanent: true },
      // Mêmes pages avec l'extension .php (encore connues de Google).
      ...(
        [
          ["/massage", "/reserver"],
          ["/carte_cadeau", "/carte-cadeau"],
          ["/fidelite", "/kobido"],
          ["/about-us", "/le-salon"],
          ["/contact-us", "/contact"],
          ["/rdv", "/reserver"],
        ] as const
      ).map(([source, destination]) => ({
        source: `${source}.php`,
        destination,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
