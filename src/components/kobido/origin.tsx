import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { Eyebrow, eyebrowAsLabel } from "@/components/ui/eyebrow";
import { getContents } from "@/content/get-content";

/**
 * Origine : mise en page éditoriale. Colonne gauche collante (titre + image),
 * texte long à droite, premier paragraphe en chapeau, citation détachée.
 *
 * Mobile et tablette (passe du 02/12/2026) : chapeau, puis l'image étroite
 * collée au bord gauche à côté de la suite du texte, en petit. La citation
 * (redite du dernier paragraphe) est masquée sous `md`.
 */
export async function KobidoOrigin() {
  const c = await getContents([
    "kobido.origine.eyebrow",
    "kobido.origine.title",
    "kobido.origine.text",
    "kobido.origine.quote",
    "kobido.origine.image",
  ] as const);
  const [first, ...rest] = c["kobido.origine.text"].split(/\n\s*\n/);
  const image = c["kobido.origine.image"];

  return (
    <section className="bg-paper section-y max-md:pb-10">
      <div className="container-site grid gap-5 md:gap-8 lg:grid-cols-[5fr_6fr] lg:gap-24">
        <div className="flex flex-col items-start gap-2 md:gap-7 lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <Eyebrow
              edit={c.edit("kobido.origine.eyebrow")}
              className={eyebrowAsLabel}
            >
              {c["kobido.origine.eyebrow"]}
            </Eyebrow>
          </Reveal>
          <SplitWords
            text={c["kobido.origine.title"]}
            edit={c.edit("kobido.origine.title")}
            className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
          />
          <RevealImage
            src={image.src}
            alt={image.alt}
            edit={c.edit("kobido.origine.image")}
            sizes="(min-width: 1024px) 35vw, 100vw"
            className="mt-2 hidden aspect-[4/5] w-[min(100%,calc(52vh*0.8))] rounded-panel lg:block"
          />
        </div>

        <div className="flex flex-col gap-5 md:gap-8 lg:pt-24">
          <Reveal>
            <p
              {...c.edit("kobido.origine.text", 0, "para")}
              className="text-lg leading-[1.55] tracking-[-0.005em] text-pretty text-ink max-md:text-base md:text-2xl"
            >
              {first}
            </p>
          </Reveal>
          {rest.length > 0 ? (
            <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-4 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-8 lg:block">
              <RevealImage
                src={image.src}
                alt={image.alt}
                edit={c.edit("kobido.origine.image")}
                sizes="(min-width: 768px) 15rem, 7.5rem"
                className="-ml-5 aspect-[3/4] rounded-r-[1.25rem] md:-ml-8 md:rounded-r-panel lg:hidden"
              />
              <div className="flex flex-col gap-4 md:gap-8">
                {rest.map((paragraph, i) => (
                  <Reveal key={i}>
                    <p
                      {...c.edit("kobido.origine.text", i + 1, "para")}
                      className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
                    >
                      {paragraph}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          ) : null}
          <Reveal className="max-md:hidden">
            <blockquote className="mt-2 border-l border-accent-500 pl-6 md:mt-10 md:pl-10">
              <p
                {...c.edit("kobido.origine.quote")}
                className="text-h4 font-serif tracking-[-0.02em] text-balance italic"
              >
                {c["kobido.origine.quote"]}
              </p>
            </blockquote>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
