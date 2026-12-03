import Link from "next/link";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SplitWords } from "@/components/motion/split-words";
import { RemixButton } from "@/components/ui/button-link";
import { LogoWordmark } from "@/components/brand/logo";
import { getContents } from "@/content/get-content";
import { getGiftCards } from "@/lib/gift-cards";
import { routes } from "@/lib/navigation";
import { cn } from "@/lib/cn";
import { formatDuration, formatPrice } from "@/services/format";

/**
 * Les cartes à offrir, dessinées comme de vraies cartes cadeaux (logo,
 * durée en grand, prix). Chaque bouton envoie vers le paiement
 * (`/carte-cadeau/commander` → Stripe Checkout, voir `src/lib/gift-card/`).
 *
 * Mobile (passe du 03/12/2026) : en-tête à gauche, cartes resserrées (les
 * deux tiennent dans un écran), note en petit.
 */
export async function GiftCardCards() {
  const [c, cards] = await Promise.all([
    getContents([
      "cadeau.formules.title",
      "cadeau.formules.intro",
      "cadeau.formules.note",
    ] as const),
    getGiftCards(),
  ]);

  return (
    <section
      id="formules"
      className="scroll-mt-24 bg-mist section-y max-md:py-10"
    >
      <div className="container-site flex flex-col gap-6 md:gap-16">
        <div className="flex max-w-2xl flex-col gap-2 md:mx-auto md:items-center md:gap-5 md:text-center">
          <SplitWords
            text={c["cadeau.formules.title"]}
            edit={c.edit("cadeau.formules.title")}
            className="text-h2 text-balance max-md:text-[1.75rem] max-md:leading-[1.15]"
          />
          <p
            {...c.edit("cadeau.formules.intro")}
            className="text-lead text-pretty text-ink-soft max-md:text-[0.875rem] max-md:leading-[1.6]"
          >
            {c["cadeau.formules.intro"]}
          </p>
        </div>

        <RevealGroup className="mx-auto grid w-full max-w-4xl gap-3 md:grid-cols-2 md:gap-6">
          {cards.map((card, i) => {
            const dark = i === cards.length - 1;
            return (
              <RevealItem key={card.id}>
                <form
                  action={routes.carteCadeauCommander}
                  method="post"
                  className={cn(
                    "flex h-full flex-col gap-5 rounded-[1.5rem] p-5 shadow-soft sm:p-8 md:gap-10 md:rounded-card md:p-10",
                    dark
                      ? "bg-gift bg-[radial-gradient(120%_90%_at_50%_42%,var(--color-gift),var(--color-gift-edge))] text-white"
                      : "bg-paper-soft text-ink",
                  )}
                >
                  <input type="hidden" name="carte" value={card.id} />
                  <div className="flex items-start justify-between gap-6">
                    <span
                      className={cn(
                        "flex items-center gap-2 text-base whitespace-nowrap md:gap-2.5 md:text-xl",
                        dark ? "text-white" : "text-accent-800",
                      )}
                    >
                      <LogoWordmark symbol />
                    </span>
                    <span
                      className={cn(
                        "hidden rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap sm:inline-block",
                        dark
                          ? "bg-white/10 text-white/85"
                          : "bg-white text-accent-800",
                      )}
                    >
                      Carte cadeau
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <p
                      className={cn(
                        "text-eyebrow max-md:text-[0.6875rem]",
                        dark ? "text-white/65" : "text-accent-800",
                      )}
                    >
                      {card.name}
                    </p>
                    <p className="font-serif text-5xl leading-none tracking-[-0.03em] italic md:text-8xl">
                      {formatDuration(card.durationMinutes)}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-sm text-pretty max-md:text-[0.8125rem] md:mt-2",
                        dark ? "text-white/75" : "text-ink-soft",
                      )}
                    >
                      {card.soins.length === 1
                        ? `Pour un ${card.soins[0]}`
                        : `Pour le soin de son choix : ${card.soins.join(", ")}`}
                    </p>
                  </div>

                  <div
                    className={cn(
                      "mt-auto flex flex-wrap items-center justify-between gap-4 border-t pt-4 md:gap-6 md:pt-6",
                      dark ? "border-white/15" : "border-line",
                    )}
                  >
                    <p className="font-serif text-3xl italic md:text-4xl">
                      {formatPrice(card.priceEuros)}
                    </p>
                    <RemixButton
                      variant={dark ? "light" : "primary"}
                      className="btn-sm-mobile"
                    >
                      Offrir cette carte
                    </RemixButton>
                  </div>
                </form>
              </RevealItem>
            );
          })}
        </RevealGroup>

        <p className="max-w-xl text-body text-pretty text-ink-soft max-md:text-[0.8125rem] md:mx-auto md:text-center">
          <span {...c.edit("cadeau.formules.note")}>
            {c["cadeau.formules.note"]}
          </span>{" "}
          <Link
            href={`${routes.contact}#ecrire`}
            className="font-medium text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
          >
            Me contacter
          </Link>
        </p>
      </div>
    </section>
  );
}
