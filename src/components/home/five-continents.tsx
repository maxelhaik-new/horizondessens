import Image from "next/image";

import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { Eyebrow, eyebrowAsLabel } from "@/components/ui/eyebrow";
import { getContents } from "@/content/get-content";
import { getService } from "@/services/get-services";
import { bookingAnchor, servicePath } from "@/services/pages";

/**
 * §5 Massage des 5 Continents : la section sombre, pour le différenciant.
 *
 * Mobile (passe du 02/12/2026) : en miroir du focus Kobido, photo étroite
 * collée au bord gauche de la carte, étiquette et titre à côté ; texte,
 * badge M5C compact et liens en dessous (`display: contents`).
 */
export async function FiveContinents() {
  if (!(await getService("5-continents"))) return null;
  const c = await getContents([
    "home.5c.image",
    "home.5c.eyebrow",
    "home.5c.title",
    "home.5c.text",
    "home.5c.licence",
  ] as const);

  return (
    <section id="5-continents" className="bg-paper px-3 py-3 md:px-4 md:py-4">
      <div className="rounded-card bg-night py-10 text-white md:py-24">
        <div className="container-site grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-5 md:grid-cols-[1fr_1.1fr] md:gap-16 lg:gap-24">
          <div className="contents md:order-1 md:flex md:flex-col md:items-start md:gap-7">
            <Reveal className="max-md:col-start-2 max-md:row-start-1 max-md:self-end">
              <Eyebrow
                tone="dark"
                edit={c.edit("home.5c.eyebrow")}
                className={eyebrowAsLabel}
              >
                {c["home.5c.eyebrow"]}
              </Eyebrow>
            </Reveal>
            <SplitWords
              text={c["home.5c.title"]}
              edit={c.edit("home.5c.title")}
              wrapperClassName="max-md:col-start-2 max-md:row-start-2 max-md:self-start"
              className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
            />
            <Reveal delay={0.15} className="max-md:col-span-2">
              <p
                {...c.edit("home.5c.text")}
                className="text-lead text-pretty text-white/75 max-md:text-[0.9375rem] max-md:leading-[1.55]"
              >
                {c["home.5c.text"]}
              </p>
            </Reveal>
            <Reveal
              delay={0.25}
              className="flex items-center gap-3 rounded-2xl bg-white/8 py-1.5 pr-4 pl-1.5 max-md:col-span-2 md:gap-4 md:rounded-full md:py-2 md:pr-6 md:pl-2"
            >
              <Image
                src="/images/badges/licence-m5c.png"
                alt="Badge Praticien M5C officiel, Fédération du massage des 5 continents"
                width={56}
                height={56}
                className="size-11 md:size-14"
              />
              <p
                {...c.edit("home.5c.licence")}
                className="text-[0.75rem] leading-snug text-white/80 md:text-sm"
              >
                {c["home.5c.licence"]}
              </p>
            </Reveal>
            <Reveal
              delay={0.35}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 max-md:col-span-2 md:gap-x-8 md:pt-2"
            >
              <ButtonLink href={servicePath("5-continents")} variant="light">
                Découvrir ce massage
              </ButtonLink>
              <TextLink
                href={bookingAnchor("5-continents")}
                className="text-white"
              >
                Réserver<span className="max-md:hidden"> ce massage</span>
              </TextLink>
            </Reveal>
          </div>

          <RevealImage
            src={c["home.5c.image"].src}
            alt={c["home.5c.image"].alt}
            edit={c.edit("home.5c.image")}
            sizes="(min-width: 768px) 55vw, 9rem"
            className="aspect-[3/4] rounded-r-[1.25rem] max-md:col-start-1 max-md:row-span-2 max-md:row-start-1 max-md:-ml-5 max-md:self-start md:order-2 md:aspect-[4/5] md:rounded-panel"
            parallax={10}
          />
        </div>
      </div>
    </section>
  );
}
