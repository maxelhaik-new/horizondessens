import { contactRequestHref } from "@/app/contact/contact-schema";
import {
  BookingSection,
  bookingReassurance,
} from "@/components/booking-module/booking-section";
import { Reveal } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { TextLink } from "@/components/ui/button-link";
import { SubscriptionPrice } from "@/components/ui/subscription-price";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";

/**
 * Réserver un Kobido (`id="reserver"`), sur le modèle des pages de soin :
 * ce que comprend la séance, le module (durées et prix y sont choisis), puis
 * la cure et « Offrir ». Remplace les anciennes sections « Formules »,
 * « Déroulé », « Mon approche » et l'appel final (25/11/2026, distill).
 */
export async function KobidoReserve() {
  const c = await getContents([
    "kobido.reserver.text",
    "kobido.reserver.cure",
  ] as const);

  return (
    <BookingSection
      slug="kobido"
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
              {...c.edit("kobido.reserver.text")}
              className="text-lead text-pretty text-ink max-md:text-[0.9375rem] max-md:leading-[1.6] max-md:text-ink-soft"
            >
              {c["kobido.reserver.text"]}
            </p>
          </Reveal>
        </header>
      )}
      footer={
        <Reveal className="flex flex-col items-start gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between md:gap-10 md:pt-8">
          <p className="max-w-2xl text-body text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]">
            <span className="font-medium text-ink">En cure. </span>
            <span {...c.edit("kobido.reserver.cure")}>
              {c["kobido.reserver.cure"]}
            </span>{" "}
            <SubscriptionPrice className="font-medium whitespace-nowrap text-ink" />
          </p>
          <div className="flex shrink-0 flex-wrap gap-x-6 gap-y-1">
            <TextLink href={contactRequestHref("abonnement")}>
              Demander l&apos;abonnement
            </TextLink>
            <TextLink href={routes.carteCadeau}>Offrir un Kobido</TextLink>
          </div>
        </Reveal>
      }
    />
  );
}
