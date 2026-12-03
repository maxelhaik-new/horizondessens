import { SplitWords } from "@/components/motion/split-words";
import { getContents } from "@/content/get-content";
import { site } from "@/lib/site";

const STEPS = ["Le soin", "Le créneau", "La confirmation par e-mail"];

/**
 * Hero Réserver : sobre et direct (on vient pour agir), étapes en ligne.
 * Mobile (passe du 03/12/2026) : accroche en 15 px, étapes et téléphone en
 * petit, pour que le premier soin apparaisse dès le premier écran.
 */
export async function BookingHero() {
  const c = await getContents([
    "reserver.hero.title",
    "reserver.hero.lead",
  ] as const);

  return (
    <section className="pt-28 pb-6 md:pt-40 md:pb-16">
      <div className="container-site grid gap-4 md:gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
        <SplitWords
          as="h1"
          text={c["reserver.hero.title"]}
          edit={c.edit("reserver.hero.title")}
          className="text-display text-balance"
          immediate
        />
        <div className="flex animate-rise flex-col gap-4 [animation-delay:400ms] md:gap-6">
          <p
            {...c.edit("reserver.hero.lead")}
            className="text-lead text-pretty text-ink-soft max-md:text-[0.9375rem] max-md:leading-[1.6]"
          >
            {c["reserver.hero.lead"]}
          </p>
          <ol className="flex flex-wrap gap-1.5 md:gap-2">
            {STEPS.map((step, i) => (
              <li
                key={step}
                className="flex items-center gap-1.5 rounded-full bg-paper-soft py-1 pr-3 pl-1 text-[0.8125rem] text-ink md:gap-2 md:py-1.5 md:pr-3.5 md:pl-1.5 md:text-sm"
              >
                <span className="grid size-5 place-items-center rounded-full bg-night text-[0.6875rem] text-white tabular-nums md:size-6 md:text-xs">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="text-sm text-ink-subtle max-md:text-[0.8125rem]">
            Une question avant de réserver ?{" "}
            <a
              href={site.phone.href}
              className="font-medium whitespace-nowrap text-ink underline decoration-current/30 underline-offset-4 hover:decoration-current"
            >
              {site.phone.display}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
