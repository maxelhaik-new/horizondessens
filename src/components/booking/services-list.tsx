import Image from "next/image";
import Link from "next/link";

import { LogoSymbol } from "@/components/brand/logo";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import {
  CompactRowLink,
  VariantPriceList,
} from "@/components/services/compact-row";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { VariantPrice } from "@/components/ui/price";
import { describeVariant } from "@/services/format";
import { AnnouncementEditor } from "@/cms/catalog/announcement-editor";
import { ServiceVisibility } from "@/cms/catalog/service-visibility";
import { VariantEditor } from "@/cms/catalog/variant-editor";
import { loadCmsState } from "@/content/store";
import { cn } from "@/lib/cn";
import { catalogKey, getCatalog, variantSettingsOf } from "@/services/catalog";
import {
  announcementPages,
  bookingAnchor,
  servicePath,
} from "@/services/pages";

/**
 * Liste des soins réservables : une ligne par soin (image, nom, sous-titre,
 * description, lien vers sa page, puis une ligne par durée : tarif et bouton
 * « Réserver » vers le module de réservation de la page (`#reserver-<min>`).
 * Données de réservation : `getServices()` ; éditorial : `service.<slug>.*`.
 *
 * Mobile (passe du 03/12/2026) : même ligne compacte que l'accueil
 * (`src/components/services/compact-row.tsx`) : vignette, nom, sous-titre,
 * tarifs et chevron, toute la ligne mène à la page du soin, où l'on
 * réserve. Pas de bouton « Réserver » ici sous `md`.
 */
export async function BookingServices() {
  const [catalog, cms, c] = await Promise.all([
    getCatalog(),
    loadCmsState(),
    getContents([
      "service.kobido.subtitle",
      "service.kobido.short",
      "service.kobido.image",
      "service.calme-et-harmonie.subtitle",
      "service.calme-et-harmonie.short",
      "service.calme-et-harmonie.image",
      "service.5-continents.subtitle",
      "service.5-continents.short",
      "service.5-continents.image",
      "service.jambes-legeres.subtitle",
      "service.jambes-legeres.short",
      "service.jambes-legeres.image",
      "service.rituel-horizon.subtitle",
      "service.rituel-horizon.short",
    ] as const),
  ]);

  // Mode édition : tous les soins (masqués compris) et leurs réglages.
  const editing = cms.editing;
  const drafts = new Set(cms.draftKeys);
  const services = editing ? catalog.all : catalog.services;

  const editorial = {
    kobido: {
      subtitle: c["service.kobido.subtitle"],
      short: c["service.kobido.short"],
      image: c["service.kobido.image"],
    },
    "calme-et-harmonie": {
      subtitle: c["service.calme-et-harmonie.subtitle"],
      short: c["service.calme-et-harmonie.short"],
      image: c["service.calme-et-harmonie.image"],
    },
    "5-continents": {
      subtitle: c["service.5-continents.subtitle"],
      short: c["service.5-continents.short"],
      image: c["service.5-continents.image"],
    },
    "jambes-legeres": {
      subtitle: c["service.jambes-legeres.subtitle"],
      short: c["service.jambes-legeres.short"],
      image: c["service.jambes-legeres.image"],
    },
    "rituel-horizon": {
      subtitle: c["service.rituel-horizon.subtitle"],
      short: c["service.rituel-horizon.short"],
      image: null,
    },
  } as const;

  return (
    <section id="soins" className="scroll-mt-24 pb-10 md:pb-24">
      <div className="container-site">
        {editing ? (
          <div className="mb-3 flex flex-col gap-3 md:mb-4">
            <p className="max-w-2xl text-sm text-pretty text-ink-soft">
              <strong className="font-medium text-ink">Promo</strong> : prix
              barré et prix promo.{" "}
              <strong className="font-medium text-ink">Visible</strong> :
              affiché sur le site. Tout reste en brouillon jusqu&apos;à «
              Publier ».
            </p>
            <AnnouncementEditor
              initial={catalog.announcementSettings}
              pages={announcementPages()}
              draft={drafts.has(catalogKey.announcement)}
            />
          </div>
        ) : null}
        <RevealGroup as="ul" className="flex flex-col gap-2 md:gap-4">
          {services.map((service) => {
            const e = editorial[service.slug];
            const key = `service.${service.slug}` as const;
            type EditKey = Parameters<typeof c.edit>[0];
            if (editing)
              return (
                <RevealItem
                  key={service.slug}
                  as="li"
                  testId={`soin-${service.slug}`}
                  className="rounded-card bg-paper-soft px-3 py-2.5 md:px-5 md:py-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "relative size-10 shrink-0 overflow-hidden rounded-xl md:size-12",
                        !service.settingsVisible && "opacity-50",
                      )}
                    >
                      {e.image ? (
                        <Image
                          src={e.image.src}
                          alt=""
                          fill
                          sizes="3rem"
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid size-full place-items-center bg-blush">
                          <LogoSymbol className="w-6 text-accent-700" />
                        </div>
                      )}
                    </div>
                    <h2 className="min-w-0 flex-1 font-serif text-[1.375rem] leading-tight italic md:text-h4">
                      <Link
                        href={servicePath(service.slug)}
                        className={cn(
                          "underline-offset-4 hover:underline",
                          !service.settingsVisible && "text-ink-subtle",
                        )}
                      >
                        {service.name}
                      </Link>
                    </h2>
                    <ServiceVisibility
                      slug={service.slug}
                      name={service.name}
                      visible={service.settingsVisible}
                      draft={drafts.has(catalogKey.service(service.slug))}
                    />
                  </div>
                  {service.settingsVisible ? (
                    <ul className="mt-2.5 divide-y divide-line border-t border-line">
                      {service.variants.map((variant) => (
                        <VariantEditor
                          key={variant.simplybookId}
                          simplybookId={variant.simplybookId}
                          serviceName={service.name}
                          initial={variantSettingsOf(variant)}
                          showVisibility={service.variants.length > 1}
                          draft={drafts.has(
                            catalogKey.variant(variant.simplybookId),
                          )}
                        />
                      ))}
                    </ul>
                  ) : null}
                </RevealItem>
              );
            return (
              <RevealItem
                key={service.slug}
                as="li"
                testId={`soin-${service.slug}`}
                className="relative grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-4 rounded-[1.25rem] bg-paper-soft p-2 pr-4 md:grid-cols-[9rem_1fr] md:gap-x-6 md:gap-y-4 md:rounded-card md:p-5 lg:grid-cols-[13rem_1fr_auto] lg:gap-8"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[0.875rem] md:aspect-square md:rounded-media lg:aspect-[4/3]">
                  {e.image ? (
                    <Image
                      {...c.edit(`${key}.image` as EditKey)}
                      src={e.image.src}
                      alt={e.image.alt}
                      fill
                      sizes="(min-width: 1024px) 13rem, (min-width: 768px) 9rem, 5rem"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid size-full place-items-center bg-blush">
                      <LogoSymbol className="w-10 text-accent-700 md:size-16" />
                    </div>
                  )}
                </div>

                {/* Mobile : nom, sous-titre, tarifs (ligne de l'accueil).
                    Desktop : sous-titre en surtitre, nom, texte court, lien. */}
                <div className="flex flex-col gap-1 md:gap-2">
                  <p
                    {...c.edit(`${key}.subtitle` as EditKey)}
                    className="text-[0.8125rem] leading-snug font-medium tracking-[0.016em] text-accent-800 md:text-eyebrow md:leading-[1.35]"
                  >
                    {e.subtitle}
                  </p>
                  <h2 className="text-h4 max-md:-order-1 max-md:text-[1.375rem] max-md:leading-tight max-md:text-balance md:text-h3">
                    {service.name}
                  </h2>
                  <p
                    {...c.edit(`${key}.short` as EditKey)}
                    className="max-w-xl text-body text-pretty text-ink-soft max-md:hidden"
                  >
                    {e.short}
                  </p>
                  <VariantPriceList
                    variants={service.variants}
                    className="md:hidden"
                  />
                  <TextLink
                    href={servicePath(service.slug)}
                    className="w-fit after:absolute after:inset-0 after:rounded-card after:content-[''] max-md:hidden"
                  >
                    Découvrir ce soin
                  </TextLink>
                </div>

                <CompactRowLink
                  href={servicePath(service.slug)}
                  name={service.name}
                />

                <ul className="col-span-2 flex flex-col gap-2 border-t border-line pt-4 max-md:hidden lg:col-span-1 lg:border-t-0 lg:pt-0">
                  {service.variants.map((variant) => (
                    <li
                      key={variant.durationMinutes}
                      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 lg:justify-end"
                    >
                      <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-ink tabular-nums">
                        <VariantPrice variant={variant} />
                      </span>
                      <ButtonLink
                        href={bookingAnchor(
                          service.slug,
                          variant.durationMinutes,
                        )}
                        size="sm"
                        className="relative z-10"
                      >
                        Réserver
                        <span className="sr-only">
                          {" "}
                          {service.name}, {describeVariant(variant)}
                        </span>
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
