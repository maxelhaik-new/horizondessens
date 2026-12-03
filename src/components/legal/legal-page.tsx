import Link from "next/link";

import { ChevronRightIcon } from "@/components/ui/icons";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { legalNav } from "@/lib/navigation";
import { site } from "@/lib/site";

export type LegalSection = { id: string; title: string; body: ReactNode };

/**
 * Gabarit des pages légales (contenu fixé dans le code, non éditable) :
 * en-tête clair avec onglets entre les trois pages, sommaire collant à
 * gauche (desktop) et texte en colonne de lecture à droite.
 *
 * Mobile (passe du 03/12/2026) : intro en 15 px, sommaire en étiquette,
 * titres de section à 20 px, texte à 15 px (`.legal-prose`), rythme resserré.
 */
export function LegalPage({
  title,
  intro,
  current,
  sections,
}: {
  title: string;
  intro: ReactNode;
  current: string;
  sections: LegalSection[];
}) {
  return (
    <article className="pt-28 pb-12 md:pt-40 md:pb-16 lg:pb-28">
      <header className="container-site flex flex-col gap-5 pb-6 md:gap-8 md:pb-16">
        <nav aria-label="Pages légales">
          <ul className="flex w-fit max-w-full flex-wrap gap-1 rounded-[1.75rem] bg-paper-soft p-1 shadow-soft">
            {legalNav.map((item) => {
              const active = item.href === current;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center rounded-full px-3.5 text-[0.8125rem] font-medium whitespace-nowrap transition-colors sm:px-5 sm:text-sm",
                      active
                        ? "bg-night text-white"
                        : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex max-w-3xl flex-col gap-3 md:gap-5">
          <h1 className="animate-rise text-display text-balance">{title}</h1>
          <div className="animate-rise text-lead text-pretty text-ink-soft [animation-delay:150ms] max-md:text-[0.9375rem] max-md:leading-[1.6]">
            {intro}
          </div>
          <p className="text-sm text-ink-subtle max-md:text-[0.8125rem]">
            Dernière mise à jour : {site.legal.updatedAt}
          </p>
        </div>
      </header>

      <div className="container-site grid gap-6 border-t border-line pt-6 md:gap-12 md:pt-12 lg:grid-cols-[16rem_1fr] lg:gap-24 lg:pt-16">
        {/* Mobile et tablette : sommaire repliable. */}
        <details className="group rounded-[1.25rem] bg-paper-soft px-4 lg:hidden">
          <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 text-eyebrow text-accent-800 max-md:text-[0.6875rem] max-md:font-semibold max-md:tracking-[0.14em]">
            Sommaire · {sections.length} sections
            <ChevronRightIcon className="size-4 rotate-90 transition-transform duration-300 group-open:-rotate-90" />
          </summary>
          <ol className="flex flex-col pb-3 text-sm max-md:text-[0.8125rem]">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex min-h-10 items-center gap-3 text-ink-soft transition-colors hover:text-ink"
                >
                  <span className="w-5 shrink-0 text-ink-subtle tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </details>

        <nav
          aria-label="Sommaire"
          className="hidden lg:sticky lg:top-32 lg:block lg:self-start"
        >
          <p className="mb-4 text-eyebrow text-accent-800">Sommaire</p>
          <ol className="flex flex-col gap-1 text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex gap-3 py-1.5 text-ink-soft transition-colors hover:text-ink"
                >
                  <span className="w-5 shrink-0 text-ink-subtle tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex max-w-[44rem] flex-col gap-8 md:gap-14">
          {sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="flex scroll-mt-28 flex-col gap-3 md:gap-5"
            >
              <h2
                id={`${s.id}-title`}
                className="flex items-baseline gap-3 font-serif text-[1.25rem] leading-tight tracking-[-0.02em] italic md:gap-4 md:text-[2rem]"
              >
                <span className="font-sans text-[0.8125rem] font-medium tracking-normal text-accent-800 not-italic tabular-nums md:text-sm">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.title}
              </h2>
              <div className="legal-prose">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
