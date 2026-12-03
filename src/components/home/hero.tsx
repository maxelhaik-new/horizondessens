import Image from "next/image";

import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";

/**
 * §1 Hero plein cadre (Serelin) : pastille, titre italique révélé mot à mot,
 * accroche, CTA, puis 4 faits clés en italique (à la place des chiffres).
 * Animations 100 % CSS : visibles sans attendre le JS (LCP, SEO).
 * Mobile (02/12/2026) : 88 % de l'écran, pour que le haut des soins
 * dépasse et invite à descendre.
 */
export async function Hero() {
  const c = await getContents([
    "home.hero.image",
    "home.hero.title",
    "home.hero.lead",
  ] as const);

  return (
    <section className="relative isolate flex min-h-[88svh] flex-col overflow-hidden bg-night text-white md:min-h-[100svh]">
      <Image
        {...c.edit("home.hero.image")}
        src={c["home.hero.image"].src}
        alt={c["home.hero.image"].alt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        className="-z-10 animate-hero-zoom object-cover object-[58%_50%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(26_17_15/0.88),rgb(26_17_15/0.2)_55%,rgb(26_17_15/0.5))]"
      />

      <div className="container-site flex flex-1 flex-col justify-end pt-36 pb-10 md:pb-16 [@media(max-height:32rem)]:justify-start [@media(max-height:32rem)]:pt-24">
        <div className="flex max-w-3xl flex-col items-start gap-6 [@media(max-height:32rem)]:gap-4">
          <SplitWords
            as="h1"
            text={c["home.hero.title"]}
            edit={c.edit("home.hero.title")}
            className="text-display text-balance [@media(max-height:32rem)]:text-h3"
            immediate
            delay={150}
          />
          <p
            {...c.edit("home.hero.lead")}
            className="max-w-lg animate-rise text-lead text-pretty text-white/75 [animation-delay:500ms]"
          >
            {c["home.hero.lead"]}
          </p>
          <div className="flex animate-rise flex-wrap items-center gap-x-8 gap-y-4 pt-2 [animation-delay:650ms]">
            <ButtonLink href={routes.reserver} variant="light">
              Choisir un soin
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
