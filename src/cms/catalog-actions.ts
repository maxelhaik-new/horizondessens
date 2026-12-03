"use server";

import { refresh } from "next/cache";

import { loadCmsState } from "@/content/store";
import { simplybook } from "@/lib/simplybook/api";
import {
  buildCatalog,
  catalogKey,
  parseAnnouncementSettings,
  parseServiceSettings,
  parseVariantSettings,
  validateAnnouncementSettings,
  validateVariantSettings,
  type AnnouncementSettings,
  type VariantSettings,
} from "@/services/catalog/model";
import { formatDuration } from "@/services/format";
import { localServices } from "@/services/local-services";
import { announcementPages } from "@/services/pages";
import type { ServiceSlug } from "@/services/types";

import type { ActionResult } from "./actions";
import { editorClient } from "./editor-client";

/*
 * Réglages du catalogue des soins (prix, durées, promos, visibilité,
 * bandeau), édités dans /reserver en mode édition. Chaque réglage est un
 * BROUILLON du mini-CMS (`cms_drafts`, clés `catalog.*`), publié avec le
 * reste par « Publier ». Revenir à la valeur publiée supprime le brouillon.
 */

type Supabase = NonNullable<
  Awaited<ReturnType<typeof editorClient>>["supabase"]
>;

/** Valeur publiée d'une clé (`undefined` si aucune). */
async function publishedValue(supabase: Supabase, key: string) {
  const { data } = await supabase
    .from("cms_content")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  return data?.value as unknown;
}

/**
 * Enregistre le brouillon, ou le supprime si la valeur revient à celle qui
 * est publiée (`fallback` : valeur du code quand rien n'est publié).
 */
async function writeDraft(
  supabase: Supabase,
  key: string,
  value: unknown,
  fallback: unknown,
): Promise<ActionResult> {
  const published = (await publishedValue(supabase, key)) ?? fallback;
  const same = JSON.stringify(published) === JSON.stringify(value);
  const { error } = same
    ? await supabase.from("cms_drafts").delete().eq("key", key)
    : await supabase
        .from("cms_drafts")
        .upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) {
    console.error("[catalogue] brouillon", key, error);
    return { ok: false, error: "Enregistrement impossible. Réessayez." };
  }
  refresh();
  return { ok: true };
}

/** Catalogue en cours d'édition (publié + brouillons), avec un réglage de plus. */
async function catalogWith(key: string, value: unknown) {
  const { values } = await loadCmsState();
  return buildCatalog(localServices, { ...values, [key]: value });
}

const LAST_SERVICE = "Au moins un soin doit rester visible sur le site.";

/** Affiche ou masque un soin. */
export async function saveServiceVisibility(
  slug: ServiceSlug,
  visible: boolean,
): Promise<ActionResult> {
  const service = localServices.find((s) => s.slug === slug);
  if (!service || typeof visible !== "boolean")
    return { ok: false, error: "Soin inconnu." };
  const { supabase, error } = await editorClient();
  if (!supabase) return { ok: false, error };

  const key = catalogKey.service(slug);
  const value = { visible };
  if (!parseServiceSettings(value))
    return { ok: false, error: "Valeur invalide." };
  if ((await catalogWith(key, value)).services.length === 0)
    return { ok: false, error: LAST_SERVICE };
  return writeDraft(supabase, key, value, { visible: true });
}

/** Durée de la prestation dans SimplyBook (`null` si injoignable). */
async function simplybookDuration(id: number) {
  try {
    const service = await simplybook<{ duration?: number }>(
      `/public/services/item/id/${id}`,
    );
    return typeof service.duration === "number" ? service.duration : null;
  } catch (error) {
    console.error("[catalogue] durée SimplyBook", id, error);
    return null;
  }
}

/** Durée, prix, promo et visibilité d'une formule. */
export async function saveVariant(
  simplybookId: number,
  settings: VariantSettings,
): Promise<ActionResult> {
  const service = localServices.find((s) =>
    s.variants.some((v) => v.simplybookId === simplybookId),
  );
  const base = service?.variants.find((v) => v.simplybookId === simplybookId);
  const value = parseVariantSettings(settings);
  if (!service || !base || !value)
    return { ok: false, error: "Formule inconnue." };

  const { supabase, error } = await editorClient();
  if (!supabase) return { ok: false, error };

  const key = catalogKey.variant(simplybookId);
  const { values } = await loadCmsState();
  const variants = buildCatalog(localServices, values).findAny(
    service.slug,
  )!.variants;
  const current = variants.find((v) => v.simplybookId === simplybookId)!;
  const others = variants
    .filter((v) => v.simplybookId !== simplybookId)
    .map((v) => v.durationMinutes);

  const issues = validateVariantSettings(value, others);
  if (issues.length) return { ok: false, error: issues.join(" ") };

  // Les créneaux sont calculés par SimplyBook : la durée affichée doit être
  // celle de la prestation, sinon on bloque.
  if (value.durationMinutes !== current.durationMinutes) {
    const remote = await simplybookDuration(simplybookId);
    if (remote === null)
      return {
        ok: false,
        error:
          "Impossible de vérifier la durée dans SimplyBook. Réessayez dans un instant.",
      };
    if (remote !== value.durationMinutes)
      return {
        ok: false,
        error: `Dans SimplyBook, cette prestation dure ${formatDuration(remote)}. Changez d'abord sa durée dans SimplyBook, puis réessayez.`,
      };
  }

  if ((await catalogWith(key, value)).services.length === 0)
    return { ok: false, error: LAST_SERVICE };

  return writeDraft(supabase, key, value, {
    durationMinutes: base.durationMinutes,
    priceEuros: base.priceEuros,
    visible: true,
    promoPriceEuros: null,
    promoActive: false,
  } satisfies Omit<VariantSettings, "priceEuros"> & {
    priceEuros: number | null;
  });
}

/** Annonce en popup (titre, texte, page, affichée ou non). */
export async function saveAnnouncement(
  settings: AnnouncementSettings,
): Promise<ActionResult> {
  const value = parseAnnouncementSettings(settings);
  if (!value) return { ok: false, error: "Valeur invalide." };
  const clean = {
    ...value,
    title: value.title.trim(),
    text: value.text.trim(),
  };
  const issues = validateAnnouncementSettings(
    clean,
    announcementPages().map((p) => p.href),
  );
  if (issues.length) return { ok: false, error: issues.join(" ") };

  const { supabase, error } = await editorClient();
  if (!supabase) return { ok: false, error };
  return writeDraft(supabase, catalogKey.announcement, clean, {
    active: false,
    title: "",
    text: "",
    href: "/reserver",
  });
}
