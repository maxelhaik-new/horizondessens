import type { Metadata } from "next";

import { LogoSymbol } from "@/components/brand/logo";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { routes } from "@/lib/navigation";
import { getServices } from "@/services/get-services";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
};

/** 404 : fond sombre (l'en-tête est transparent hors des pages claires). */
export default async function NotFound() {
  const visible = new Set((await getServices()).map((s) => s.slug));
  return (
    <section className="flex min-h-svh items-center bg-night pt-28 pb-24 text-white md:pt-32 md:pb-20">
      <div className="container-site flex flex-col items-start gap-5 md:gap-8">
        <LogoSymbol className="w-11 text-accent-300 md:size-14" />
        <p className="text-eyebrow text-white/70 max-md:text-[0.6875rem]">
          Erreur 404
        </p>
        <h1 className="max-w-3xl text-display text-balance">
          Cette page s&apos;est égarée en chemin
        </h1>
        <p className="max-w-xl text-lead text-pretty text-white/75 max-md:text-[0.9375rem] max-md:leading-[1.6]">
          Elle a peut-être changé d&apos;adresse avec le nouveau site. Les
          soins, le Kobido, le 5 Continents et la réservation sont à portée de
          main.
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <ButtonLink href={routes.home} variant="light">
            Retour à l&apos;accueil
          </ButtonLink>
          {visible.has("kobido") ? (
            <TextLink href={routes.kobido}>Le Kobido</TextLink>
          ) : null}
          {visible.has("5-continents") ? (
            <TextLink href={routes.cinqContinents}>Le 5 Continents</TextLink>
          ) : null}
          <TextLink href={routes.reserver}>Choisir un soin</TextLink>
        </div>
      </div>
    </section>
  );
}
