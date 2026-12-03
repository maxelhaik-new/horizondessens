import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import type { TemplateServicePageSlug } from "@/services/pages";

import { getServicePageContents } from "./content";

/**
 * Le soin : ce qu'il est (chapeau) et comment il se déroule (les temps du
 * soin, numérotés car l'ordre compte). Titre et image à gauche, texte à
 * droite. Mobile (passe du 02/12/2026) : image étroite collée au bord droit,
 * titre et chapeau à côté ; les temps du soin en liste serrée dessous. Le bloc
 * de texte passe en `display: contents` pour se placer dans la grille.
 */
export async function ServicePresentation({
  slug,
}: {
  slug: TemplateServicePageSlug;
}) {
  const c = await getServicePageContents(slug, [
    "soin.title",
    "soin.text",
    "soin.items",
    "soin.image",
  ] as const);
  const items = c["soin.items"];

  return (
    <section className="bg-paper section-y">
      <div className="container-site grid grid-cols-[minmax(0,1fr)_8rem] gap-x-4 gap-y-4 md:grid-cols-1 md:gap-x-24 md:gap-y-8 lg:grid-cols-[5fr_7fr] lg:grid-rows-[auto_1fr]">
        <SplitWords
          text={c["soin.title"]}
          edit={c.edit("soin.title")}
          wrapperClassName="max-md:col-start-1 max-md:row-start-1 max-md:self-end"
          className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15] lg:col-start-1"
        />

        <RevealImage
          src={c["soin.image"].src}
          alt={c["soin.image"].alt}
          edit={c.edit("soin.image")}
          sizes="(min-width: 1024px) 38vw, (min-width: 768px) 28rem, 8rem"
          className="aspect-[3/4] rounded-l-[1.25rem] max-md:col-start-2 max-md:row-span-2 max-md:row-start-1 max-md:-mr-5 max-md:self-start md:aspect-[4/5] md:max-w-md md:rounded-panel lg:col-start-1 lg:row-start-2 lg:max-w-none lg:self-start"
        />

        <div className="contents md:flex md:flex-col md:gap-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-3">
          <Reveal className="max-md:col-start-1 max-md:row-start-2">
            <p
              {...c.edit("soin.text")}
              className="text-lg leading-[1.55] tracking-[-0.005em] text-pretty text-ink max-md:text-[0.9375rem] md:text-2xl"
            >
              {c["soin.text"]}
            </p>
          </Reveal>

          {items.length > 0 ? (
            <RevealGroup
              as="ol"
              className="border-b border-line max-md:col-span-2 max-md:mt-2"
            >
              {items.map((item, i) => (
                <RevealItem
                  as="li"
                  key={i}
                  className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-line py-3 md:grid-cols-[4rem_1fr] md:gap-x-4 md:py-8"
                >
                  <span
                    aria-hidden
                    className="font-serif text-xl leading-none text-accent-700 italic md:text-4xl"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1 md:gap-2">
                    <h3 className="text-h4 font-serif tracking-[-0.02em] italic max-md:text-[1.0625rem] max-md:leading-snug">
                      <span className="sr-only">{i + 1}. </span>
                      <span {...c.edit("soin.items", i, "title")}>
                        {item.title}
                      </span>
                    </h3>
                    <p
                      {...c.edit("soin.items", i, "text")}
                      className="max-w-xl text-body text-pretty text-ink-soft max-md:text-[0.875rem] max-md:leading-[1.55]"
                    >
                      {item.text}
                    </p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          ) : null}
        </div>
      </div>
    </section>
  );
}
