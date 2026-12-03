import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { getServicePageContents } from "@/components/service-page/content";

/**
 * Prologue : une grande phrase qui ouvre le récit, puis l'histoire du soin
 * (ce qu'il réunit, pourquoi il est rare) face à l'image des huiles.
 *
 * Mobile (passe du 02/12/2026) : image étroite collée au bord droit, à côté
 * du chapeau ; la suite du récit en dessous, en petit. Le bloc de texte passe
 * en `display: contents` pour placer ses paragraphes dans la grille.
 */
export async function FiveContinentsPrologue() {
  const c = await getServicePageContents("5-continents", [
    "prologue.title",
    "prologue.text",
    "prologue.image",
  ] as const);
  const [first, ...rest] = c["prologue.text"].split(/\n\s*\n/);

  return (
    <section className="bg-paper section-y">
      <div className="container-site flex flex-col gap-6 md:gap-20">
        <SplitWords
          as="h2"
          text={c["prologue.title"]}
          edit={c.edit("prologue.title")}
          className="max-w-5xl text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.2] md:text-[clamp(3rem,5.2vw,4.75rem)] md:leading-[1.1]"
        />

        <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-start gap-x-4 gap-y-5 md:grid-cols-1 md:items-end md:gap-10 lg:grid-cols-[5fr_6fr] lg:gap-24">
          <RevealImage
            src={c["prologue.image"].src}
            alt={c["prologue.image"].alt}
            edit={c.edit("prologue.image")}
            sizes="(min-width: 1024px) 38vw, (min-width: 768px) 28rem, 8.5rem"
            className="aspect-[3/4] rounded-l-[1.25rem] max-md:col-start-2 max-md:row-start-1 max-md:-mr-5 md:aspect-[4/5] md:max-w-md md:rounded-panel lg:max-w-none"
          />
          <div className="contents md:flex md:flex-col md:gap-7 lg:pb-4">
            <Reveal className="max-md:col-start-1 max-md:row-start-1 max-md:self-center">
              <p
                {...c.edit("prologue.text", 0, "para")}
                className="text-xl leading-[1.5] tracking-[-0.005em] text-pretty text-ink max-md:text-[0.9375rem] max-md:leading-[1.55] md:text-2xl"
              >
                {first}
              </p>
            </Reveal>
            {rest.map((paragraph, i) => (
              <Reveal key={i} className="max-md:col-span-2">
                <p
                  {...c.edit("prologue.text", i + 1, "para")}
                  className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
