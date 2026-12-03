import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { eyebrowAsLabel } from "@/components/ui/eyebrow";
import {
  CompactRowLink,
  VariantPriceList,
} from "@/components/services/compact-row";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContents } from "@/content/get-content";
import { getServices } from "@/services/get-services";
import { bookingAnchor, servicePath } from "@/services/pages";
import type { Service, ServiceSlug } from "@/services/types";

type FeaturedSlug = Exclude<ServiceSlug, "rituel-horizon">;

/** Soins présentés en grandes cartes ; le Rituel Horizon a sa ligne discrète. */
const FEATURED: FeaturedSlug[] = [
  "kobido",
  "calme-et-harmonie",
  "5-continents",
  "jambes-legeres",
];

/**
 * §3 Les soins : grandes cartes (Serelin « treatments ») — image à gauche,
 * titre italique, texte, durées/tarifs et CTA à droite. Fond dégradé rosé.
 *
 * Mobile (passe du 02/12/2026) : plus de rail. Les quatre soins se lisent
 * d'un coup d'œil, en lignes compactes (vignette, nom, sous-titre, prix,
 * chevron) ; toute la ligne mène à la page du soin, où l'on réserve. Le
 * texte court est masqué (le sous-titre dit déjà « quoi + bénéfice ») ;
 * le Rituel Horizon devient une cinquième ligne en pointillés.
 */
export async function Services() {
  const [services, c] = await Promise.all([
    getServices(),
    getContents([
      "home.soins.eyebrow",
      "home.soins.title",
      "home.soins.surmesure",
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
    ] as const),
  ]);

  const rituel = services.some((s) => s.slug === "rituel-horizon");
  const featured = FEATURED.map((slug) =>
    services.find((s) => s.slug === slug),
  ).filter((s): s is Service & { slug: FeaturedSlug } => Boolean(s));

  return (
    <section
      id="soins"
      className="bg-[linear-gradient(180deg,var(--color-paper),var(--color-blush)_18%,var(--color-blush))] section-y"
    >
      <div className="container-site">
        <SectionHeading
          eyebrow={c["home.soins.eyebrow"]}
          title={c["home.soins.title"]}
          edit={{
            eyebrow: c.edit("home.soins.eyebrow"),
            title: c.edit("home.soins.title"),
          }}
          className="max-md:items-start max-md:gap-2 max-md:text-left"
          eyebrowClassName={eyebrowAsLabel}
          titleClassName="max-md:text-[2rem] max-md:leading-[1.15]"
        />

        <ol
          aria-label="Les soins"
          className="mt-6 flex flex-col gap-2 md:mt-20 md:gap-8"
        >
          {featured.map((service) => {
            const image = c[`service.${service.slug}.image`];
            return (
              <li key={service.slug} className="flex">
                <Reveal className="flex w-full">
                  <article className="group relative grid w-full grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-4 rounded-[1.25rem] bg-paper p-2 pr-4 md:grid-cols-[1.25fr_1fr] md:items-stretch md:gap-12 md:rounded-card md:p-4 lg:min-h-[35rem]">
                    <RevealImage
                      src={image.src}
                      alt={image.alt}
                      edit={c.edit(`service.${service.slug}.image`)}
                      sizes="(min-width: 768px) 55vw, 5rem"
                      className="aspect-[4/5] rounded-[0.875rem] md:aspect-auto md:h-full md:rounded-panel"
                      parallax={6}
                      imageClassName="transition-transform duration-[1400ms] ease-serelin group-hover:scale-105"
                    />
                    <div className="flex h-full flex-col justify-between gap-2 md:gap-10 md:py-10 md:pr-10">
                      <div className="flex flex-col gap-1 md:gap-5">
                        <SplitWords
                          as="h3"
                          text={service.name}
                          className="text-h3 text-balance max-md:text-[1.375rem] max-md:leading-tight"
                        />
                        <p
                          {...c.edit(`service.${service.slug}.subtitle`)}
                          className="text-[0.8125rem] leading-snug font-medium tracking-[0.016em] text-accent-800 md:text-sm"
                        >
                          {c[`service.${service.slug}.subtitle`]}
                        </p>
                        <p
                          {...c.edit(`service.${service.slug}.short`)}
                          className="max-w-md text-body text-pretty text-ink-soft max-md:hidden md:text-lead"
                        >
                          {c[`service.${service.slug}.short`]}
                        </p>
                      </div>
                      <div className="flex flex-col gap-5 md:gap-6">
                        <VariantPriceList
                          variants={service.variants}
                          className="md:gap-2"
                          itemClassName="md:rounded-full md:bg-white/80 md:px-4 md:py-2 md:text-sm md:text-ink"
                        />
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-md:hidden md:gap-x-8">
                          <ButtonLink
                            href={bookingAnchor(service.slug)}
                            className="relative z-10"
                          >
                            Réserver
                          </ButtonLink>
                          <TextLink
                            href={servicePath(service.slug)}
                            className="after:absolute after:inset-0 after:rounded-card after:content-['']"
                          >
                            Découvrir ce soin
                          </TextLink>
                        </div>
                      </div>
                    </div>
                    {/* Mobile : toute la ligne mène à la page du soin. */}
                    <CompactRowLink
                      href={servicePath(service.slug)}
                      name={service.name}
                    />
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>

        {rituel ? (
          <Reveal className="relative mt-2 flex flex-col items-start gap-1 rounded-[1.25rem] border border-dashed border-line-strong px-4 py-3.5 md:mx-auto md:mt-20 md:max-w-2xl md:items-center md:gap-6 md:rounded-none md:border-0 md:p-0 md:text-center">
            <p
              {...c.edit("home.soins.surmesure")}
              className="text-[0.875rem] leading-[1.5] text-pretty md:text-lead"
            >
              {c["home.soins.surmesure"]}
            </p>
            <TextLink
              href={servicePath("rituel-horizon")}
              className="max-md:text-[0.8125rem]"
            >
              Découvrir le Rituel Horizon
            </TextLink>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
