import Link from "next/link";

import { routes } from "@/lib/navigation";

/**
 * Mode édition seulement : la page d'un soin masqué reste consultable par
 * les éditeurs, les visiteurs sont redirigés vers « Soins et tarifs ».
 */
export function HiddenServiceNotice() {
  return (
    <div
      role="status"
      className="fixed top-24 left-1/2 z-[60] w-max max-w-[calc(100vw-24px)] -translate-x-1/2 rounded-full bg-night px-5 py-2.5 font-sans text-[13px] text-white shadow-lift md:top-28"
    >
      Soin masqué : les visiteurs sont redirigés vers{" "}
      <Link
        href={`${routes.reserver}#soins`}
        className="underline underline-offset-4"
      >
        Soins et tarifs
      </Link>
      .
    </div>
  );
}
