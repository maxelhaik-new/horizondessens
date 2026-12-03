import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { Eyebrow, eyebrowAsLabel } from "@/components/ui/eyebrow";
import { SparkIcon } from "@/components/ui/icons";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";
import { getService } from "@/services/get-services";
import { bookingAnchor } from "@/services/pages";

/**
 * §4 Focus Kobido : porte d'entrée du public qui connaît déjà le soin.
 *
 * Mobile (passe du 02/12/2026) : photo étroite collée au bord droit, à côté
 * de l'étiquette et du titre ; texte et bénéfices resserrés en dessous. Le
 * bloc de texte passe en `display: contents` pour placer ses enfants dans
 * la grille mobile.
 */
export async function KobidoFocus() {
  if (!(await getService("kobido"))) return null;
  const c = await getContents([
    "home.kobido.image",
    "home.kobido.eyebrow",
    "home.kobido.title",
    "home.kobido.text",
    "home.kobido.benefits",
  ] as const);

  return (
    <section className="bg-paper section-y">
      <div className="container-site grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-x-4 gap-y-5 md:grid-cols-2 md:gap-16 lg:gap-24">
        <RevealImage
          src={c["home.kobido.image"].src}
          alt={c["home.kobido.image"].alt}
          edit={c.edit("home.kobido.image")}
          sizes="(min-width: 768px) 50vw, 9rem"
          className="aspect-[3/4] rounded-l-[1.25rem] max-md:col-start-2 max-md:row-span-2 max-md:row-start-1 max-md:-mr-5 max-md:self-start md:aspect-[4/5] md:rounded-card"
        />

        <div className="contents md:flex md:flex-col md:items-start md:gap-7">
          <Reveal className="max-md:col-start-1 max-md:row-start-1 max-md:self-end">
            <Eyebrow
              edit={c.edit("home.kobido.eyebrow")}
              className={eyebrowAsLabel}
            >
              {c["home.kobido.eyebrow"]}
            </Eyebrow>
          </Reveal>
          <SplitWords
            text={c["home.kobido.title"]}
            edit={c.edit("home.kobido.title")}
            wrapperClassName="max-md:col-start-1 max-md:row-start-2 max-md:self-start"
            className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
          />
          <Reveal delay={0.15} className="max-md:col-span-2">
            <p
              {...c.edit("home.kobido.text")}
              className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.55]"
            >
              {c["home.kobido.text"]}
            </p>
          </Reveal>

          <RevealGroup
            as="ul"
            className="flex w-full flex-col border-t border-line max-md:col-span-2"
          >
            {c["home.kobido.benefits"].map((benefit, i) => (
              <RevealItem
                as="li"
                key={i}
                className="flex items-center gap-3 border-b border-line py-2.5 md:gap-4 md:py-5"
              >
                <SparkIcon className="size-3 shrink-0 text-accent-600" />
                <span
                  {...c.edit("home.kobido.benefits", i)}
                  className="font-serif text-base leading-snug tracking-[-0.01em] italic md:text-2xl"
                >
                  {benefit}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal className="flex flex-wrap items-center gap-x-6 gap-y-3 max-md:col-span-2 md:gap-x-8 md:pt-2">
            <ButtonLink href={routes.kobido}>Découvrir le Kobido</ButtonLink>
            <TextLink href={bookingAnchor("kobido")}>
              Réserver<span className="max-md:hidden"> un Kobido</span>
            </TextLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
