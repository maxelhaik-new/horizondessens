import Image from "next/image";

import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";
import { site } from "@/lib/site";

import { directionsUrl } from "./directions";

/**
 * Hero Le salon : composition claire et éditoriale (titre à gauche, accroche
 * et adresse à droite), puis une grande image panoramique de la salle.
 *
 * Mobile (passe du 02/12/2026) : tout tient dans le premier écran. Titre,
 * accroche, puis une colonne étroite d'infos pratiques en petit (adresse,
 * itinéraire, horaires) à côté de la photo, qui file jusqu'au bord droit.
 * Le bouton est masqué sur mobile : « Choisir un soin » est dans l'appel
 * final de la page (la barre flottante a été retirée le 03/12/2026).
 */
export async function SalonHero() {
  const c = await getContents([
    "salon.hero.title",
    "salon.hero.lead",
    "salon.hero.image",
  ] as const);
  const { address, hours } = site;
  const label =
    "text-[0.6875rem] font-semibold tracking-[0.14em] text-accent-800 uppercase";

  return (
    <section className="pt-28 pb-4 md:pt-40">
      <div className="container-site grid items-end gap-4 pb-7 md:gap-8 md:pb-14 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <SplitWords
          as="h1"
          text={c["salon.hero.title"]}
          edit={c.edit("salon.hero.title")}
          className="text-display text-balance max-md:text-[2.75rem] max-md:leading-[1.1]"
          immediate
        />
        <div className="flex animate-rise flex-col items-start gap-6 [animation-delay:400ms]">
          <p
            {...c.edit("salon.hero.lead")}
            className="max-w-md text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.55]"
          >
            {c["salon.hero.lead"]}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-md:hidden">
            <ButtonLink href={routes.reserver}>Choisir un soin</ButtonLink>
            <p className="text-sm text-ink-subtle">
              {address.street}
              <br />
              {address.postalCode} {address.city}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[7.75rem_minmax(0,1fr)] items-end gap-4 pl-5 md:block md:px-3">
        {/* Infos pratiques (mobile) : déjà dans le hero desktop et l'appel final. */}
        <dl className="flex animate-rise flex-col gap-5 pb-1 [animation-delay:500ms] md:hidden">
          <div className="flex flex-col gap-1.5">
            <dt className={label}>Adresse</dt>
            <dd className="text-[0.8125rem] leading-snug text-ink-soft">
              {address.street}
              <br />
              {address.postalCode}{" "}
              <span className="whitespace-nowrap">{address.city}</span>
            </dd>
            <dd>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener"
                className="-my-3 inline-flex min-h-11 items-center text-[0.8125rem] font-medium text-ink underline decoration-line-strong underline-offset-4"
              >
                Itinéraire
              </a>
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className={label}>Horaires</dt>
            <dd className="text-[0.8125rem] leading-snug text-ink-soft">
              {hours.days}
              {hours.slots.map((slot) => (
                <span key={slot} className="block tabular-nums">
                  {slot}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className="relative aspect-[3/4] max-h-[24rem] w-full animate-rise overflow-hidden rounded-l-panel [animation-delay:200ms] md:aspect-[16/10] md:max-h-none md:rounded-card lg:aspect-[21/9]">
          <Image
            {...c.edit("salon.hero.image")}
            src={c["salon.hero.image"].src}
            alt={c["salon.hero.image"].alt}
            fill
            sizes="(min-width: 768px) 100vw, 60vw"
            loading="eager"
            fetchPriority="high"
            className="animate-hero-zoom object-cover object-[50%_60%]"
          />
        </div>
      </div>
    </section>
  );
}
