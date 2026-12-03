import { contactRequestHref } from "@/app/contact/contact-schema";
import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { ButtonLink } from "@/components/ui/button-link";
import { SubscriptionPrice } from "@/components/ui/subscription-price";
import { getService } from "@/services/get-services";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";

/**
 * §9 Abonnement (« revenir ») et carte cadeau (« offrir »), côte à côte.
 * Mobile (03/12/2026) : deux cartes empilées de même construction (titre,
 * texte, bouton), la carte cadeau avec sa photo en bandeau au-dessus.
 */
export async function Offers() {
  const kobido = await getService("kobido");
  const c = await getContents([
    "home.abo.title",
    "home.abo.text",
    "home.cadeau.image",
    "home.cadeau.title",
    "home.cadeau.text",
  ] as const);

  return (
    <section id="abonnement" className="bg-paper section-y">
      <div className="container-site">
        <ul
          aria-label="Revenir ou offrir"
          className="grid gap-4 md:grid-cols-[1fr_1.2fr] md:gap-6"
        >
          {kobido ? (
            <Reveal
              as="li"
              className="flex flex-col justify-start gap-3 rounded-[1.5rem] bg-blush p-6 md:justify-between md:gap-16 md:rounded-card md:p-12"
            >
              <h2
                {...c.edit("home.abo.title")}
                className="text-h3 text-balance max-md:text-[1.625rem] max-md:leading-[1.15]"
              >
                {c["home.abo.title"]}
              </h2>
              <div className="flex flex-col items-start gap-4 md:gap-8">
                <p
                  {...c.edit("home.abo.text")}
                  className="max-w-sm text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
                >
                  {c["home.abo.text"]}
                </p>
                <SubscriptionPrice className="-mt-1 text-[0.9375rem] font-medium text-accent-800 md:-mt-4 md:text-sm" />
                <ButtonLink
                  href={contactRequestHref("abonnement")}
                  className="btn-sm-mobile"
                >
                  Demander l&apos;abonnement
                </ButtonLink>
              </div>
            </Reveal>
          ) : null}

          <Reveal
            as="li"
            delay={0.08}
            className="flex flex-col gap-1 rounded-[1.5rem] bg-paper-soft p-2 md:flex md:flex-col md:items-stretch md:gap-3 md:rounded-card md:p-4"
          >
            <RevealImage
              src={c["home.cadeau.image"].src}
              alt={c["home.cadeau.image"].alt}
              edit={c.edit("home.cadeau.image")}
              sizes="(min-width: 768px) 55vw, 100vw"
              className="aspect-[16/9] w-full rounded-[1.125rem] md:aspect-[4/3] md:rounded-panel"
              parallax={4}
            />
            <div className="flex flex-col items-start gap-3 px-4 pt-4 pb-4 md:gap-5 md:px-8 md:pt-4 md:pb-8">
              <h2
                {...c.edit("home.cadeau.title")}
                className="text-h3 text-balance max-md:text-[1.625rem] max-md:leading-[1.15]"
              >
                {c["home.cadeau.title"]}
              </h2>
              <p
                {...c.edit("home.cadeau.text")}
                className="max-w-md text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
              >
                {c["home.cadeau.text"]}
              </p>
              <div className="pt-1 md:pt-2">
                <ButtonLink href={routes.carteCadeau} className="btn-sm-mobile">
                  Offrir une carte<span className="max-md:hidden"> cadeau</span>
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
