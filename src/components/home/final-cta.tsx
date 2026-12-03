import { Logo } from "@/components/brand/logo";
import { Reveal } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { ButtonLink, TextLink } from "@/components/ui/button-link";
import { getContents } from "@/content/get-content";
import { routes } from "@/lib/navigation";
import { site } from "@/lib/site";

/**
 * §10 Appel final (Serelin « cta ») : grande carte claire posée sur le fond
 * rosé du bas de page — logo et titre à gauche, texte et CTA à droite.
 * Le footer enchaîne sur le même fond.
 * Mobile (02/12/2026) : carte resserrée, logo masqué (il est dans l'en-tête).
 */
export async function FinalCta() {
  const c = await getContents(["home.final.title", "home.final.text"] as const);

  return (
    <section className="bg-[linear-gradient(180deg,var(--color-paper),var(--color-mist))] pt-4 md:pt-16">
      <div className="container-site">
        <Reveal className="grid gap-4 rounded-[1.75rem] border border-white bg-[linear-gradient(160deg,white,var(--color-paper-soft)_45%,var(--color-accent-100))] p-6 shadow-soft md:grid-cols-[1.3fr_1fr] md:gap-16 md:rounded-card md:p-14">
          <div className="flex flex-col gap-10">
            <Logo className="text-accent-800 max-md:hidden" />
            <SplitWords
              text={c["home.final.title"]}
              edit={c.edit("home.final.title")}
              className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
            />
          </div>
          <div className="flex flex-col justify-between gap-5 md:gap-10">
            <p
              {...c.edit("home.final.text")}
              className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.55]"
            >
              {c["home.final.text"]}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:gap-x-8">
              <ButtonLink href={routes.reserver} variant="primary">
                Choisir un soin
              </ButtonLink>
              <TextLink href={site.phone.href}>{site.phone.display}</TextLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
