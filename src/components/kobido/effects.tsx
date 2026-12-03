import { Reveal } from "@/components/motion/reveal";
import { RevealImage } from "@/components/motion/reveal-image";
import { eyebrowAsLabel } from "@/components/ui/eyebrow";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContents } from "@/content/get-content";
import { cn } from "@/lib/cn";

/**
 * Ressentis : grille « bento » asymétrique (une carte sombre, une avec image).
 * Mobile (passe du 02/12/2026) : grille 2 × 2 compacte, tout est visible
 * sans glisser (les textes sont courts).
 */
export async function KobidoEffects() {
  const c = await getContents([
    "kobido.effets.eyebrow",
    "kobido.effets.title",
    "kobido.effets.items",
  ] as const);
  const items = c["kobido.effets.items"];

  const styles = [
    "md:col-span-4 bg-night text-white md:min-h-80",
    "md:col-span-2 bg-paper-soft",
    "md:col-span-2 bg-accent-200",
    "md:col-span-4 bg-paper-soft md:grid md:grid-cols-2 md:gap-8 md:p-3 md:pl-10",
  ];

  return (
    <section className="bg-paper section-y max-md:pt-10">
      <div className="container-site">
        <SectionHeading
          eyebrow={c["kobido.effets.eyebrow"]}
          title={c["kobido.effets.title"]}
          className="max-md:items-start max-md:gap-2 max-md:text-left"
          eyebrowClassName={eyebrowAsLabel}
          titleClassName="max-md:text-[1.75rem] max-md:leading-[1.15]"
          edit={{
            eyebrow: c.edit("kobido.effets.eyebrow"),
            title: c.edit("kobido.effets.title"),
          }}
        />
        <ul
          aria-label={c["kobido.effets.title"]}
          className="mt-6 grid grid-cols-1 gap-2 md:mt-16 md:grid-cols-6 md:gap-4"
        >
          {items.map((item, i) => (
            <Reveal
              key={i}
              as="li"
              delay={i * 0.06}
              className={cn(
                "flex flex-col justify-between gap-4 rounded-[1.25rem] p-4 md:gap-10 md:rounded-card md:p-10",
                styles[i % styles.length],
              )}
            >
              <div className="flex h-full justify-between gap-4 max-md:items-baseline max-md:justify-start md:flex-col md:gap-10 md:py-7">
                <span
                  className={cn(
                    "shrink-0 font-serif text-2xl leading-none italic max-md:w-7 md:text-6xl",
                    i === 0 ? "text-accent-300" : "text-accent-700",
                  )}
                  aria-hidden
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-col gap-1.5 md:gap-3">
                  <h3
                    {...c.edit("kobido.effets.items", i, "title")}
                    className="text-h4 font-serif tracking-[-0.02em] text-balance italic max-md:text-[1.0625rem] max-md:leading-snug"
                  >
                    {item.title}
                  </h3>
                  <p
                    {...c.edit("kobido.effets.items", i, "text")}
                    className={cn(
                      "max-w-md text-body text-pretty max-md:text-[0.9375rem] max-md:leading-[1.55]",
                      i === 0 ? "text-white/75" : "text-ink-soft",
                    )}
                  >
                    {item.text}
                  </p>
                </div>
              </div>
              {i === 3 ? (
                <RevealImage
                  src="/images/massages/visage-6.jpg"
                  alt=""
                  sizes="(min-width: 768px) 30vw, 100vw"
                  parallax={0}
                  className="hidden min-h-64 rounded-panel md:block"
                />
              ) : null}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
