import Link from "next/link";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { SplitWords } from "@/components/motion/split-words";
import { CheckIcon } from "@/components/ui/icons";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";

/**
 * Comment ça marche (étapes numérotées, visuel collant à gauche) puis
 * les conditions essentielles, avec renvoi vers les CGV.
 *
 * Mobile (03/12/2026) : sans image (le hero montre déjà la carte en main),
 * titre puis étapes : numéro et titre sur une ligne, texte à 15 px dessous.
 */
export async function GiftCardHowItWorks() {
  const c = await getContents([
    "cadeau.steps.title",
    "cadeau.steps.items",
    "cadeau.steps.image",
    "cadeau.conditions.title",
    "cadeau.conditions.items",
  ] as const);

  return (
    <section className="section-y max-md:py-10">
      <div className="container-site grid gap-8 md:grid-cols-1 md:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="max-md:hidden lg:sticky lg:top-32 lg:self-start">
          <RevealImage
            src={c["cadeau.steps.image"].src}
            edit={c.edit("cadeau.steps.image")}
            alt={c["cadeau.steps.image"].alt}
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="aspect-[4/5] max-h-[70vh] w-full rounded-card"
          />
        </div>

        <div className="flex flex-col gap-10 md:gap-14">
          <div className="flex flex-col gap-6 md:gap-8">
            <SplitWords
              text={c["cadeau.steps.title"]}
              edit={c.edit("cadeau.steps.title")}
              className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
            />
            <RevealGroup as="ol" className="flex flex-col border-t border-line">
              {c["cadeau.steps.items"].map((step, i) => (
                <RevealItem
                  key={i}
                  as="li"
                  className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-line py-5 md:grid-cols-[4rem_1fr] md:gap-4 md:py-7"
                >
                  <span className="pt-1 font-serif text-xl leading-none text-accent-800 italic lining-nums tabular-nums md:pt-0 md:text-3xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <h3
                      {...c.edit("cadeau.steps.items", i, "title")}
                      className="text-h4 max-md:text-[1.375rem] max-md:leading-[1.2]"
                    >
                      {step.title}
                    </h3>
                    <p
                      {...c.edit("cadeau.steps.items", i, "text")}
                      className="max-w-lg text-body text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
                    >
                      {step.text}
                    </p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>

          <Reveal className="flex flex-col gap-4 rounded-[1.5rem] bg-paper-soft p-6 md:gap-6 md:rounded-card md:p-10">
            <h2
              {...c.edit("cadeau.conditions.title")}
              className="text-h4 max-md:text-[1.375rem]"
            >
              {c["cadeau.conditions.title"]}
            </h2>
            <ul className="flex flex-col gap-3">
              {c["cadeau.conditions.items"].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-body text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.55]"
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-blush text-accent-800 md:size-6">
                    <CheckIcon className="size-3.5" />
                  </span>
                  <span {...c.edit("cadeau.conditions.items", i)}>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href={`${routes.cgv}#cartes-cadeaux`}
              className="w-fit py-2 text-sm font-medium underline decoration-current/30 underline-offset-[6px] hover:decoration-current max-md:text-[0.9375rem] md:py-0"
            >
              Conditions générales de vente
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
