import {
  BookingSection,
  bookingReassurance,
} from "@/components/booking-module/booking-section";
import { Reveal } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { TextLink } from "@/components/ui/button-link";
import type { ServicePageSlug } from "@/services/pages";

import { getServicePageContents } from "./content";
import { giftLink } from "./gift";

/**
 * Réserver (`id="reserver"`) : ce que comprend la séance, le module de
 * réservation (durée et prix y sont affichés), puis « Offrir ». L'abonnement
 * ne concerne que le Kobido (réponse d'Élodie) : il n'apparaît pas ici.
 * Remplace les anciennes sections « Formule » et « Réservation ».
 */
export async function ServiceReserve({ slug }: { slug: ServicePageSlug }) {
  const c = await getServicePageContents(slug, ["reserver.text"] as const);
  const gift = giftLink();

  return (
    <BookingSection
      slug={slug}
      className="scroll-mt-24 bg-mist section-y max-md:py-10"
      heading={(online) => (
        <header className="grid gap-3 md:gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <div className="flex flex-col gap-2 md:gap-5">
            <SplitWords
              as="h2"
              text="Choisissez votre moment"
              className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
            />
            {online ? (
              <Reveal className="group-has-[[data-booking-fallback]]/booking:hidden max-md:hidden">
                <p className="max-w-lg text-body text-pretty text-ink-soft">
                  {bookingReassurance}
                </p>
              </Reveal>
            ) : null}
          </div>
          <Reveal className="flex flex-col gap-1.5 md:gap-3 lg:pb-1">
            <p className="text-eyebrow text-accent-800 max-md:sr-only">
              Ce que comprend la séance
            </p>
            <p
              {...c.edit("reserver.text")}
              className="text-lead text-pretty text-ink max-md:text-[0.9375rem] max-md:leading-[1.6] max-md:text-ink-soft"
            >
              {c["reserver.text"]}
            </p>
          </Reveal>
        </header>
      )}
      footer={
        <Reveal className="flex flex-col items-start gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between md:gap-10 md:pt-8">
          <p className="max-w-2xl text-body text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]">
            <span className="font-medium text-ink">À offrir. </span>
            Une carte cadeau d&apos;une séance d&apos;1h15, pour le soin de son
            choix. Réglée en ligne, reçue par e-mail.
          </p>
          <TextLink href={gift.href} className="shrink-0">
            {gift.label}
          </TextLink>
        </Reveal>
      }
    />
  );
}
