"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useRef } from "react";

import type { EditAttrs } from "@/content/edit";
import type { ImageValue } from "@/content/schema";
import { cn } from "@/lib/cn";

/**
 * Rangée de grandes images arrondies qui glisse horizontalement pendant le
 * défilement vertical (galerie « experience » de Serelin). Sur mobile ou
 * avec mouvement réduit : défilement horizontal natif au doigt.
 */
export function SalonGallery({
  images,
}: {
  images: Array<ImageValue & { edit?: EditAttrs }>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const raw = useTransform(scrollYProgress, [0, 1], ["4%", "-28%"]);
  const x = useSpring(raw, { stiffness: 90, damping: 30 });

  return (
    <div ref={ref} className="mt-8 md:mt-20">
      {/* Mobile / mouvement réduit : scroll horizontal natif */}
      <ul
        className={cn(
          "flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] items-end gap-2.5 overflow-x-auto px-5 pb-2 md:gap-4",
          reduceMotion ? "md:px-8" : "md:hidden",
        )}
      >
        {images.map((img, i) => (
          <li
            key={i}
            className={cn(
              "relative shrink-0 snap-start overflow-hidden rounded-[1.25rem] md:rounded-card",
              i % 2 === 0
                ? "aspect-[4/5] w-[50vw] md:w-[30vw]"
                : "aspect-[3/2] w-[62vw] md:w-[44vw]",
            )}
          >
            <Image
              {...img.edit}
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 768px) 45vw, 62vw"
              className="object-cover"
            />
          </li>
        ))}
      </ul>

      {/* Desktop : la rangée suit le scroll */}
      {reduceMotion ? null : (
        <motion.ul style={{ x }} className="hidden gap-8 pl-[8vw] md:flex">
          {images.map((img, i) => (
            <li
              key={i}
              className={cn(
                "relative shrink-0 overflow-hidden rounded-card",
                i % 2 === 0
                  ? "aspect-[4/5] w-[30vw]"
                  : "aspect-[3/2] w-[44vw] self-end",
              )}
            >
              <Image
                {...img.edit}
                src={img.src}
                alt={img.alt}
                fill
                sizes="45vw"
                className="object-cover"
              />
            </li>
          ))}
        </motion.ul>
      )}
    </div>
  );
}
