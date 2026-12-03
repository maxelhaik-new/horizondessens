import "server-only";

import { draftMode } from "next/headers";

import { isCmsConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const SESSION_EXPIRED =
  "Votre session a expiré. Reconnectez-vous sur /admin pour continuer.";

/** Client Supabase d'un éditeur autorisé, ou un message d'erreur. */
export async function editorClient() {
  if (!isCmsConfigured)
    return { error: "Le CMS n'est pas configuré (clé Supabase absente)." };
  const { isEnabled } = await draftMode();
  if (!isEnabled) return { error: SESSION_EXPIRED };

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { error: SESSION_EXPIRED };

  const { data: allowed } = await supabase.rpc("is_cms_editor");
  if (!allowed) return { error: "Ce compte n'a pas les droits d'édition." };
  return { supabase };
}
