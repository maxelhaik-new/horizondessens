import Link from "next/link";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";
import { site } from "@/lib/site";

/**
 * Bon à savoir : annulation, règlement, carte cadeau, jour du soin.
 * Mobile (passe du 03/12/2026) : grille 2 × 2 en petit, titre à 28 px.
 */
export async function BookingInfos() {
  const c = await getContents([
    "reserver.infos.title",
    "reserver.infos.items",
  ] as const);

  return (
    <section className="section-y max-md:py-10">
      <div className="container-site flex flex-col gap-5 md:gap-12">
        <SplitWords
          text={c["reserver.infos.title"]}
          edit={c.edit("reserver.infos.title")}
          className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
        />
        <RevealGroup
          as="ul"
          className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-5 md:gap-x-10 md:gap-y-8 md:pt-10 lg:grid-cols-4"
        >
          {c["reserver.infos.items"].map((item, i) => (
            <RevealItem
              key={i}
              as="li"
              className="flex flex-col gap-1.5 md:gap-3"
            >
              <span className="font-serif text-xl leading-none text-accent-800 italic lining-nums tabular-nums md:text-3xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3
                {...c.edit("reserver.infos.items", i, "title")}
                className="text-h4 max-md:text-[1.0625rem] max-md:leading-snug"
              >
                {item.title}
              </h3>
              <p
                {...c.edit("reserver.infos.items", i, "text")}
                className="text-body text-pretty text-ink-soft max-md:text-[0.8125rem] max-md:leading-[1.55]"
              >
                {item.text}
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
        <p className="text-body text-pretty text-ink-soft max-md:text-[0.8125rem]">
          Une autre question ? Appelez-moi au{" "}
          <a
            href={site.phone.href}
            className="font-medium whitespace-nowrap text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
          >
            {site.phone.display}
          </a>{" "}
          ou{" "}
          <Link
            href={routes.contact}
            className="font-medium text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
          >
            écrivez-moi
          </Link>
          . Les conditions complètes sont dans les{" "}
          <Link
            href={routes.cgv}
            className="font-medium text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
          >
            conditions générales de vente
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
