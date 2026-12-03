import { eyebrowAsLabel } from "@/components/ui/eyebrow";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContents } from "@/content/get-content";

import { GesturesScroller } from "./gestures-scroller";

/** Les gestes : liste numérotée, image collante qui change au défilement. */
export async function KobidoGestures() {
  const c = await getContents([
    "kobido.gestes.eyebrow",
    "kobido.gestes.title",
    "kobido.gestes.items",
  ] as const);

  return (
    <section className="bg-[linear-gradient(180deg,var(--color-paper),var(--color-blush))] section-y max-md:pt-8 max-md:pb-10">
      <div className="container-site">
        <SectionHeading
          eyebrow={c["kobido.gestes.eyebrow"]}
          title={c["kobido.gestes.title"]}
          align="left"
          className="max-md:gap-2"
          eyebrowClassName={eyebrowAsLabel}
          titleClassName="max-md:text-[1.75rem] max-md:leading-[1.15]"
          edit={{
            eyebrow: c.edit("kobido.gestes.eyebrow"),
            title: c.edit("kobido.gestes.title"),
          }}
        />
        <GesturesScroller
          items={c["kobido.gestes.items"].map((item, i) => ({
            ...item,
            edit: {
              title: c.edit("kobido.gestes.items", i, "title"),
              text: c.edit("kobido.gestes.items", i, "text"),
              image: c.edit("kobido.gestes.items", i, "image"),
            },
          }))}
        />
      </div>
    </section>
  );
}
