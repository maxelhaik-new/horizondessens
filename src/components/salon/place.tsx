import Image from "next/image";

import { InView } from "@/components/motion/in-view";
import { Reveal } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { getContents } from "@/content/get-content";
import { cn } from "@/lib/cn";

/*
 * Mosaïque de toutes les images du lieu, ouverte en cascade à l'arrivée
 * (`.tile-in`, CSS). Mobile : 6 colonnes, 6 rangées basses, la colonne de
 * droite décalée d'une demi-image (tout le lieu d'un coup d'œil, sans rail).
 *  Mobile                   Desktop (≥ 48rem)
 *  ┌────────┬───┐           ┌──────────┬────┐
 *  │   0    │ 1 │           │    0     │ 1  │
 *  │        ├───┤           │          ├────┤
 *  ├───┬────┤ 2 │           ├────┬─────┤ 2  │
 *  │ 3 │ 4  ├───┤           │ 3  │  4  │    │
 *  │   │    │ 5 │           │    ├─────┴────┤
 *  └───┴────┴───┘           │    │    5     │
 *                           └────┴──────────┘
 */
const slots = [
  "col-span-4 row-span-3 md:row-span-2",
  "col-span-2 row-span-2 md:row-span-1",
  "col-span-2 row-span-2",
  "col-span-2 row-span-3 md:row-span-2",
  "col-span-2 row-span-3 md:row-span-1",
  "col-span-2 row-span-2 md:col-span-4 md:row-span-1",
];

/** Le lieu : texte d'introduction et mosaïque de toutes les images. */
export async function SalonPlace() {
  const c = await getContents([
    "salon.lieu.title",
    "salon.lieu.text",
    "salon.lieu.gallery",
  ] as const);
  const gallery = c["salon.lieu.gallery"];

  return (
    <section className="section-y">
      <div className="container-site flex flex-col gap-6 md:gap-16">
        <div className="grid gap-3 md:gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <SplitWords
            text={c["salon.lieu.title"]}
            edit={c.edit("salon.lieu.title")}
            className="text-h2 text-balance max-md:text-[2rem]"
          />
          <Reveal>
            <p
              {...c.edit("salon.lieu.text")}
              className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.55] lg:pt-3"
            >
              {c["salon.lieu.text"]}
            </p>
          </Reveal>
        </div>

        <InView>
          <ul
            aria-label="Le salon en images"
            className="grid auto-rows-[4rem] grid-cols-6 gap-1.5 min-[400px]:auto-rows-[4.5rem] md:grid-rows-[repeat(4,clamp(12rem,18vw,16rem))] md:gap-4"
          >
            {gallery.map((item, i) => (
              <li
                key={i}
                style={{ "--i": i } as React.CSSProperties}
                className={cn(
                  "tile-in group relative overflow-hidden rounded-[1.125rem] md:rounded-panel",
                  slots[i] ?? "col-span-2 row-span-2",
                )}
              >
                <Image
                  {...c.edit("salon.lieu.gallery", i)}
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 768px) 60vw, 60vw"
                  className="object-cover transition-transform duration-[1.2s] ease-serelin group-hover:scale-105"
                />
                <span
                  {...c.edit("salon.lieu.gallery", i, "caption")}
                  className="absolute bottom-1.5 left-1.5 max-w-[calc(100%-0.75rem)] rounded-[0.625rem] bg-paper-soft/85 px-2 py-1 text-[0.6875rem] leading-tight font-medium text-ink backdrop-blur-md md:bottom-5 md:left-5 md:rounded-full md:px-4 md:py-2 md:text-sm"
                >
                  {item.caption}
                </span>
              </li>
            ))}
          </ul>
        </InView>
      </div>
    </section>
  );
}
