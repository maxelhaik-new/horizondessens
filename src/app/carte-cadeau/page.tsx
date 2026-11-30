import type { Metadata } from "next";
import { Suspense } from "react";

import { GiftCardCards } from "@/components/gift-card/cards";
import { GiftCardHero } from "@/components/gift-card/hero";
import { GiftCardHowItWorks } from "@/components/gift-card/how-it-works";
import { GiftCardTestSend } from "@/components/gift-card/test-send";
import { getGiftCards } from "@/lib/gift-cards";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, ids, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

// Metas fixes (non éditables) — mots-clés : « carte cadeau massage Tours », « carte cadeau Kobido Tours ».
export const metadata: Metadata = pageMetadata({
  title: "Carte cadeau massage et Kobido à Tours",
  description:
    "Offrez une séance d'1h ou d'1h15 chez Horizon des Sens, à Saint-Cyr-sur-Loire : Kobido ou massage, au choix. Réglée en ligne, envoyée par e-mail, valable 6 mois.",
  path: "/carte-cadeau",
});

/** Page Carte cadeau (vitrine) : formules, fonctionnement, conditions. */
export default async function GiftCardPage() {
  const cards = await getGiftCards();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `Carte cadeau ${site.name}`,
      description:
        "Carte cadeau pour une séance d'1h ou d'1h15 chez Horizon des Sens, à Saint-Cyr-sur-Loire près de Tours : Kobido ou massage bien-être au choix. Réglée en ligne, envoyée par e-mail en PDF, valable 6 mois.",
      image: [
        `${site.url}/images/carte-cadeau/main-carte-1.jpg`,
        `${site.url}/images/carte-cadeau/main-carte-2.jpg`,
        `${site.url}/images/carte-cadeau/main-carte-3.jpg`,
      ],
      brand: { "@type": "Brand", name: site.name },
      // Fiches de marchand (Google) : carte envoyée par e-mail dès le
      // paiement, gratuitement ; rétractation de 14 jours (CGV). Pas
      // d'avis ni de note tant qu'il n'y en a pas de vrais.
      offers: cards.map((card) => ({
        "@type": "Offer",
        name: `Carte cadeau séance ${card.durationMinutes} min`,
        sku: card.id,
        price: card.priceEuros,
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: `${site.url}/carte-cadeau`,
        seller: { "@id": ids.business },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: 0,
            currency: "EUR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "FR",
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
              "@type": "QuantitativeValue",
              minValue: 0,
              maxValue: 0,
              unitCode: "DAY",
            },
            transitTime: {
              "@type": "QuantitativeValue",
              minValue: 0,
              maxValue: 0,
              unitCode: "DAY",
            },
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "FR",
          returnPolicyCategory:
            "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 14,
          returnFees: "https://schema.org/FreeReturn",
          returnMethod: "https://schema.org/ReturnByMail",
        },
      })),
    },
    breadcrumbJsonLd([["Carte cadeau", "/carte-cadeau"]]),
  ];

  return (
    <>
      <GiftCardHero />
      <GiftCardCards />
      <GiftCardHowItWorks />
      {/* Éditeurs connectés seulement (mode édition) */}
      <Suspense>
        <GiftCardTestSend />
      </Suspense>
      <JsonLd data={jsonLd} />
    </>
  );
}
