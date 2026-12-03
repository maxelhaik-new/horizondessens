import type { Metadata, Viewport } from "next";
import { Suspense } from "react";

import { CmsEditorRoot } from "@/cms/editor-root";
import { ChromeTint } from "@/components/layout/chrome-tint";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SiteNavData } from "@/components/layout/site-nav-data";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { JsonLd } from "@/components/seo/json-ld";
import { TrialsDock } from "@/components/trials/trials";
import { isIndexable, siteGraph } from "@/lib/seo";
import { getCatalog } from "@/services/catalog";
import { site } from "@/lib/site";

import { fontLogo, fontSans, fontSerif, trialFontVariables } from "./fonts";
import "./globals.css";
import "@/components/trials/font-trials.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description:
    "Kobido et massages bien-être par Élodie Poirier, au bord de la Loire à Saint-Cyr-sur-Loire, près de Tours.",
  applicationName: site.name,
  authors: [{ name: site.practitioner, url: site.url }],
  creator: site.legal.developer.name,
  publisher: site.name,
  category: "Bien-être",
  formatDetection: { telephone: false, email: false, address: false },
  robots: isIndexable
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: site.name },
};

export const viewport: Viewport = {
  // Plein écran jusque sous l'encoche ; les éléments fixés en bas
  // (barre « Réserver ») tiennent compte de `safe-area-inset-bottom`.
  viewportFit: "cover",
};

/** JSON-LD commun : offres et prix lus dans le catalogue des soins. */
async function SiteJsonLd() {
  return <JsonLd data={siteGraph(await getCatalog())} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${fontSerif.variable} ${fontSans.variable} ${fontLogo.variable} ${trialFontVariables} antialiased`}
    >
      <body className="flex min-h-svh flex-col">
        <a
          href="#contenu"
          className="sr-only z-[60] rounded-full bg-night px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Aller au contenu
        </a>
        <SmoothScroll>
          <SiteNavData>
            <Header />
          </SiteNavData>
          <main id="contenu" className="flex-1">
            {children}
          </main>
          <Footer />
          <CookieBanner />
          <ChromeTint />
        </SmoothScroll>
        {/* TEMPORAIRE : essais typographiques (CONTEXTE.md §15). */}
        <TrialsDock />
        <SiteJsonLd />
        <Suspense>
          <CmsEditorRoot />
        </Suspense>
      </body>
    </html>
  );
}
