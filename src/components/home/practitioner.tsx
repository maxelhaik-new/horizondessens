import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { TextLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";

/**
 * §7 Élodie : portrait et texte à la première personne.
 * Mobile (02/12/2026) : portrait étroit collé au bord droit de la carte,
 * nom et fonction à côté, texte en dessous (`display: contents`).
 */
export async function Practitioner() {
  const c = await getContents([
    "home.elodie.image",
    "home.elodie.title",
    "home.elodie.subtitle",
    "home.elodie.text",
  ] as const);

  return (
    <section id="elodie" className="bg-paper px-3 md:px-4">
      <div className="rounded-card bg-blush py-10 md:py-24">
        <div className="container-site grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-x-4 gap-y-5 md:grid-cols-[0.9fr_1.1fr] md:gap-16 lg:gap-24">
          <RevealImage
            src={c["home.elodie.image"].src}
            alt={c["home.elodie.image"].alt}
            edit={c.edit("home.elodie.image")}
            sizes="(min-width: 768px) 40vw, 9rem"
            className="aspect-[3/4] rounded-l-[1.25rem] max-md:col-start-2 max-md:row-start-1 max-md:-mr-5 md:mx-auto md:aspect-[4/5] md:w-full md:max-w-md md:rounded-card"
            parallax={4}
          />

          <div className="contents md:flex md:flex-col md:items-start md:gap-6">
            <div className="flex flex-col gap-1.5 max-md:col-start-1 max-md:row-start-1 md:gap-2">
              <SplitWords
                text={c["home.elodie.title"]}
                edit={c.edit("home.elodie.title")}
                className="text-h2 max-md:text-[1.75rem] max-md:leading-[1.15]"
              />
              <Reveal delay={0.1}>
                <p
                  {...c.edit("home.elodie.subtitle")}
                  className="text-lead text-balance text-accent-800 max-md:text-[0.8125rem] max-md:leading-snug"
                >
                  {c["home.elodie.subtitle"]}
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.2} className="max-md:col-span-2">
              <p
                {...c.edit("home.elodie.text")}
                className="max-w-xl text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.55]"
              >
                {c["home.elodie.text"]}
              </p>
            </Reveal>
            <Reveal delay={0.3} className="max-md:col-span-2">
              <TextLink href={`${routes.salon}#elodie`}>Mon parcours</TextLink>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
