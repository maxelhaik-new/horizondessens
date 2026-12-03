import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Rail } from "@/components/ui/rail";
import { getContents } from "@/content/get-content";
import { site } from "@/lib/site";

/**
 * Le parcours d'Élodie (version longue) : portrait et citation collants à
 * gauche, récit en chapitres datés à droite, reliés par un fil vertical.
 *
 * Mobile (passe du 02/12/2026) : panneau collé au bord gauche, arrondi à
 * droite ; le portrait déborde au-dessus du panneau (il chevauche la section
 * précédente), titre et citation à côté de lui. L'introduction est masquée
 * (le premier chapitre dit la même chose) ; chapitres en rail de cartes
 * compactes, dates en petites capitales.
 * Les blocs d'en-tête et de portrait passent en `display: contents` pour
 * que leurs enfants se placent dans la grille mobile.
 */
export async function SalonStory() {
  const c = await getContents([
    "salon.elodie.eyebrow",
    "salon.elodie.title",
    "salon.elodie.intro",
    "salon.elodie.image",
    "salon.elodie.chapters",
    "salon.elodie.quote",
  ] as const);

  return (
    <section
      id="elodie"
      className="scroll-mt-24 bg-paper-soft section-y max-md:mt-12 max-md:mr-3 max-md:rounded-r-panel max-md:pt-6"
    >
      <div className="container-site grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 gap-y-6 md:grid-cols-1 md:gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-20 lg:gap-y-16">
        <div className="contents md:flex md:max-w-3xl md:flex-col md:items-start md:gap-6 lg:col-span-2">
          <Eyebrow
            edit={c.edit("salon.elodie.eyebrow")}
            className="max-md:hidden"
          >
            {c["salon.elodie.eyebrow"]}
          </Eyebrow>
          <SplitWords
            text={c["salon.elodie.title"]}
            edit={c.edit("salon.elodie.title")}
            wrapperClassName="max-md:col-start-2 max-md:row-start-1 max-md:self-end"
            className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
          />
          <Reveal className="max-md:hidden">
            <p
              {...c.edit("salon.elodie.intro")}
              className="max-w-[65ch] text-lead text-pretty text-ink-soft"
            >
              {c["salon.elodie.intro"]}
            </p>
          </Reveal>
        </div>

        <div className="contents sm:flex-col sm:items-stretch md:flex md:gap-8 lg:sticky lg:top-32 lg:self-start">
          <RevealImage
            src={c["salon.elodie.image"].src}
            alt={c["salon.elodie.image"].alt}
            edit={c.edit("salon.elodie.image")}
            sizes="(min-width: 1024px) 38vw, (min-width: 768px) 28rem, 8rem"
            className="aspect-[3/4] w-full rounded-[1.25rem] max-md:col-start-1 max-md:row-span-2 max-md:row-start-1 max-md:-mt-14 max-md:self-start md:mt-0 md:max-h-[70vh] md:max-w-md md:rounded-card lg:max-w-none"
          />
          <Reveal className="max-md:col-start-2 max-md:row-start-2">
            <figure className="flex flex-col gap-2 border-l-2 border-accent-500 pl-3 md:gap-3 md:pl-6">
              <blockquote className="font-serif text-[1.0625rem] leading-snug tracking-[-0.01em] text-balance italic sm:text-2xl md:text-3xl">
                «{" "}
                <span {...c.edit("salon.elodie.quote")}>
                  {c["salon.elodie.quote"]}
                </span>{" "}
                »
              </blockquote>
              <figcaption className="text-xs text-ink-subtle md:text-sm">
                {site.practitioner}
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <div className="col-span-2 min-w-0 md:col-span-1">
          <Rail
            as="ol"
            label="Mon parcours"
            className="md:relative md:flex md:flex-col"
            itemClassName="max-md:*:w-[78%] max-md:*:max-w-[19rem]"
          >
            {c["salon.elodie.chapters"].map((chapter, i, all) => (
              <li
                key={i}
                className="relative flex flex-col gap-1.5 rounded-[1.25rem] bg-paper p-5 md:grid md:grid-cols-[1.25rem_8rem_1fr] md:gap-x-8 md:gap-y-0 md:rounded-none md:bg-transparent md:p-0 md:pb-12 md:last:pb-0"
              >
                {/* Fil et point du chapitre (desktop) */}
                <span
                  aria-hidden
                  className="relative hidden justify-center md:flex"
                >
                  <span
                    className={
                      i === all.length - 1
                        ? "mt-2 size-3 rounded-full bg-night ring-4 ring-paper-soft"
                        : "mt-2 size-3 rounded-full border-2 border-accent-600 bg-paper-soft"
                    }
                  />
                  {i < all.length - 1 ? (
                    <span className="absolute top-6 -bottom-2 w-px bg-line" />
                  ) : null}
                </span>
                <p
                  {...c.edit("salon.elodie.chapters", i, "time")}
                  className="text-[0.6875rem] font-semibold tracking-[0.14em] text-accent-800 uppercase md:pt-0.5 md:font-serif md:text-2xl md:leading-tight md:font-normal md:tracking-normal md:normal-case md:italic"
                >
                  {chapter.time}
                </p>
                <div className="flex flex-col gap-2 md:col-start-3 md:gap-3">
                  <h3
                    {...c.edit("salon.elodie.chapters", i, "title")}
                    className="text-h4 max-md:text-[1.375rem]"
                  >
                    {chapter.title}
                  </h3>
                  <p
                    {...c.edit("salon.elodie.chapters", i, "text")}
                    className="max-w-xl text-body text-pretty text-ink-soft max-md:text-[0.875rem] max-md:leading-[1.55]"
                  >
                    {chapter.text}
                  </p>
                </div>
              </li>
            ))}
          </Rail>
        </div>
      </div>
    </section>
  );
}
