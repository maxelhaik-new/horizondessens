import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

/**
 * Anciennes fiches du site PHP (`/massage-details?id=N`, voir
 * docs/site-actuel.md) → le soin qui leur correspond aujourd'hui, sinon la
 * page des soins et tarifs. Fait ici plutôt que dans `next.config.ts`, qui
 * recopierait `?id=N` dans l'URL de destination.
 */
const legacyServices: Record<string, string> = {
  "0": "/massage-calme-et-harmonie", // Reiki Usui
  "1": "/rituel-horizon", // À chacun son massage
  "3": "/massage-calme-et-harmonie", // Le Sérénité (crânien)
  "6": "/massage-5-continents",
  "7": "/jambes-legeres-reflexologie-plantaire", // Réflexologie plantaire
};

/**
 * Rafraîchit la session Supabase de l'éditeur (jetons d'une heure).
 * Ne s'exécute QUE sur /admin, sur l'ancienne URL ci-dessus et pour les navigateurs en mode édition
 * (cookie Draft Mode) : les visiteurs ne passent jamais par ici.
 */
export async function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/massage-details" ||
    request.nextUrl.pathname === "/massage-details.php"
  ) {
    const id = request.nextUrl.searchParams.get("id") ?? "";
    const target = new URL(legacyServices[id] ?? "/reserver", request.url);
    return NextResponse.redirect(target, 308);
  }

  let response = NextResponse.next({ request });
  if (!supabaseKey) return response;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list)
          response.cookies.set(name, value, options);
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: [
    "/massage-details",
    "/massage-details.php",
    "/admin/:path*",
    {
      source:
        "/((?!_next/static|_next/image|images/|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|txt|xml|webmanifest)$).*)",
      has: [{ type: "cookie", key: "__prerender_bypass" }],
    },
  ],
};
