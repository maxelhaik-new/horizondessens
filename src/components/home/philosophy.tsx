import Image from "next/image";

import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { Eyebrow, eyebrowAsLabel } from "@/components/ui/eyebrow";
import { getContents } from "@/content/get-content";
import { cn } from "@/lib/cn";

/**
 * Médaillons flottants (décor, non éditables) — position, taille, vitesse.
 * Masqués sous `sm` (03/12/2026) : à cette taille ils ne lisaient plus que
 * comme deux pastilles isolées ; la citation se suffit.
 */
const ORBS = [
  {
    src: "/images/ambiance/gua-sha.jpg",
    className: "left-[6%] top-[8%] size-20 max-sm:hidden md:size-28",
    distance: 120,
  },
  {
    src: "/images/ambiance/flacon-ombre.jpg",
    className: "right-[8%] top-[4%] size-16 max-sm:hidden md:size-24",
    distance: 70,
  },
  {
    src: "/images/massages/nuque.jpg",
    className: "bottom-[10%] left-[14%] size-16 max-sm:hidden md:size-24",
    distance: 90,
  },
  {
    src: "/images/massages/huile-4.jpg",
    className: "right-[4%] top-[48%] size-24 max-sm:hidden md:size-32",
    distance: 150,
  },
  {
    src: "/images/massages/cou.jpg",
    className: "right-[22%] bottom-[4%] size-16 max-sm:hidden md:size-20",
    distance: 60,
  },
] as const;

/**
 * Déclaration d'Élodie en très grand italique, entourée de médaillons
 * photo qui flottent en parallaxe (section « philosophy » de Serelin).
 */
export async function Philosophy() {
  const c = await getContents([
    "home.philo.eyebrow",
    "home.philo.text",
  ] as const);

  return (
    <section className="relative overflow-hidden bg-paper pt-16 pb-12 sm:py-24 md:py-40">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {ORBS.map((orb) => (
          <Parallax
            key={orb.src}
            distance={orb.distance}
            className={cn("absolute", orb.className)}
          >
            <div className="relative size-full overflow-hidden rounded-full shadow-soft">
              <Image
                src={orb.src}
                alt=""
                fill
                sizes="128px"
                className="object-cover"
              />
            </div>
          </Parallax>
        ))}
      </div>

      <div className="relative container-site flex flex-col items-center gap-4 text-center md:gap-8">
        <Reveal>
          <Eyebrow
            edit={c.edit("home.philo.eyebrow")}
            className={`${eyebrowAsLabel} max-md:sr-only`}
          >
            {c["home.philo.eyebrow"]}
          </Eyebrow>
        </Reveal>
        <SplitWords
          as="p"
          text={c["home.philo.text"]}
          edit={c.edit("home.philo.text")}
          className="max-w-4xl text-h2 text-balance text-ink max-md:text-[1.875rem] max-md:leading-[1.22]"
        />
      </div>
    </section>
  );
}
