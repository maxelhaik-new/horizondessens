import type { ReactNode } from "react";

import { SplitWords } from "@/components/motion/split-words";
import { TextLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/navigation";
import { site } from "@/lib/site";

import { ContactForm } from "./contact-form";

/**
 * Haut de la page Contact (distill, 26/11/2026) : le formulaire est l'action
 * principale, visible dès le premier écran. Desktop : titre, intro et
 * coordonnées à gauche, formulaire à droite. Mobile : titre, intro,
 * formulaire, puis coordonnées. Pas de hero photo, pas d'animation qui
 * dépende du JS (au-dessus de la ligne de flottaison).
 *
 * Mobile (passe du 03/12/2026) : intro en 15 px, renvoi vers la réservation
 * et coordonnées en petit (grille 2 × 2), formulaire resserré.
 */
export async function ContactConversation() {
  const c = await getContents([
    "contact.form.title",
    "contact.form.intro",
  ] as const);
  const { address, hours } = site;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${address.street}, ${address.postalCode} ${address.city}`,
  )}`;

  return (
    <section id="ecrire" className="scroll-mt-8 pt-28 pb-8 md:pt-40 md:pb-16">
      <div className="container-site grid gap-6 md:gap-10 lg:grid-cols-[1fr_1.15fr] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-12">
        <div className="flex flex-col items-start gap-4 md:gap-6 lg:col-start-1 lg:row-start-1">
          <SplitWords
            as="h1"
            text={c["contact.form.title"]}
            edit={c.edit("contact.form.title")}
            className="text-display text-balance"
            immediate
            delay={100}
          />
          <div className="flex animate-rise flex-col items-start gap-3 [animation-delay:300ms] md:gap-5">
            <p
              {...c.edit("contact.form.intro")}
              className="max-w-md text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
            >
              {c["contact.form.intro"]}
            </p>
            <p className="max-w-md text-body text-pretty text-ink-soft max-md:text-[0.8125rem]">
              Pour prendre rendez-vous, le plus rapide reste la réservation en
              ligne.{" "}
              <TextLink href={routes.reserver} className="text-ink">
                Choisir un soin
              </TextLink>
            </p>
          </div>
        </div>

        <div className="animate-rise rounded-[1.5rem] bg-paper-soft p-4 shadow-soft [animation-delay:200ms] sm:p-6 md:rounded-card md:p-10 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ContactForm />
        </div>

        <dl className="grid animate-rise grid-flow-dense grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-5 [animation-delay:400ms] md:gap-x-10 md:gap-y-6 md:pt-8 lg:col-start-1 lg:row-start-2 lg:self-start">
          <Detail term="Téléphone">
            <a href={site.phone.href} className="hover:text-accent-800">
              {site.phone.display}
            </a>
          </Detail>
          <Detail term="E-mail" className="max-md:col-span-2">
            <a
              href={`mailto:${site.email}`}
              className="break-all hover:text-accent-800"
            >
              {site.email}
            </a>
          </Detail>
          <Detail term="Horaires">
            {hours.days}
            <br />
            {hours.slots.join(" · ")}
          </Detail>
          <Detail term="Adresse">
            {address.street}
            <br />
            {address.postalCode} {address.city}
            <br />
            <TextLink href={directionsUrl} className="mt-1">
              Itinéraire
            </TextLink>
          </Detail>
        </dl>
      </div>
    </section>
  );
}

function Detail({
  term,
  children,
  className,
}: {
  term: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 md:gap-1.5", className)}>
      <dt className="text-sm text-ink-subtle max-md:text-[0.6875rem] max-md:font-semibold max-md:tracking-[0.14em] max-md:uppercase">
        {term}
      </dt>
      <dd className="text-body text-ink max-md:text-[0.8125rem] max-md:leading-[1.5]">
        {children}
      </dd>
    </div>
  );
}
