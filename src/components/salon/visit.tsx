import { Reveal } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";
import { site } from "@/lib/site";

import { directionsUrl } from "./directions";

/**
 * Appel final du salon : grande carte sombre, sans image (la page en compte
 * déjà beaucoup). Titre, texte et boutons ; adresse et horaires (desktop :
 * sur mobile ils sont dans le hero) ; puis « ce qui vous attend » en petit
 * (`salon.details.items`, déplacés ici depuis la section du lieu le
 * 02/12/2026 : ce sont des informations pratiques).
 *
 * Mobile (03/12/2026) : titre, texte, atouts, puis les boutons en dernier
 * (l'action conclut la carte). Le premier bloc passe en `display: contents`
 * pour que les boutons prennent leur place dans la grille (`order-last`).
 */
export async function SalonVisit() {
  const c = await getContents([
    "salon.final.title",
    "salon.final.text",
    "salon.details.items",
  ] as const);
  const { address, hours } = site;

  const term = "text-eyebrow text-white/60";
  const detail = "font-serif text-2xl leading-snug tracking-[-0.01em] italic";

  return (
    <section className="pt-4 pb-12 md:pb-16 lg:pb-24">
      <div className="container-site">
        <Reveal className="grid gap-6 rounded-card bg-night px-6 py-8 text-white max-md:rounded-panel md:gap-12 md:p-14 lg:grid-cols-[1.2fr_1fr] lg:gap-x-20">
          <div className="contents md:flex md:flex-col md:items-start md:gap-6">
            <SplitWords
              text={c["salon.final.title"]}
              edit={c.edit("salon.final.title")}
              className="text-h2 text-balance max-md:text-[1.875rem] max-md:leading-[1.15]"
            />
            <p
              {...c.edit("salon.final.text")}
              className="max-w-md text-lead text-pretty text-white/75 max-md:-mt-2 max-md:text-[0.9375rem] max-md:leading-[1.6]"
            >
              {c["salon.final.text"]}
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 max-md:order-last max-md:pt-2 md:pt-2">
              <ButtonLink href={routes.reserver} variant="light">
                Choisir un soin
              </ButtonLink>
              <TextLink href={routes.contact} className="text-white">
                Me contacter
              </TextLink>
            </div>
          </div>

          <dl className="grid content-end gap-8 max-md:hidden sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex flex-col gap-3">
              <dt className={term}>Adresse</dt>
              <dd className={detail}>
                {address.street}
                <br />
                {address.postalCode} {address.city}
              </dd>
              <dd>
                <TextLink href={directionsUrl} className="text-white">
                  Itinéraire
                </TextLink>
              </dd>
            </div>
            <div className="flex flex-col gap-3">
              <dt className={term}>Horaires</dt>
              <dd className={detail}>
                {hours.days}
                <br />
                {hours.slots.join(" · ")}
              </dd>
            </div>
          </dl>

          <ul className="grid gap-5 border-t border-white/15 pt-6 md:grid-cols-3 md:gap-10 md:pt-10 lg:col-span-2">
            {c["salon.details.items"].map((item, i) => (
              <li key={i} className="flex flex-col gap-1">
                <h3
                  {...c.edit("salon.details.items", i, "title")}
                  className="font-serif text-[1.1875rem] leading-snug tracking-[-0.01em] italic md:text-xl"
                >
                  {item.title}
                </h3>
                <p
                  {...c.edit("salon.details.items", i, "text")}
                  className="text-[0.9375rem] leading-[1.6] text-pretty text-white/70 md:text-sm md:leading-[1.55]"
                >
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
