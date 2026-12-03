import { draftMode } from "next/headers";

import { contentDefaults } from "@/content/defaults";
import { contentFields, type ContentKey } from "@/content/registry";
import { loadCmsState, resolveValue } from "@/content/store";
import { buildCatalog } from "@/services/catalog/model";
import { formatDuration } from "@/services/format";
import { localServices } from "@/services/local-services";

import { CmsEditor } from "./editor";

/**
 * Monte l'éditeur en mode édition seulement (Draft Mode actif après la
 * connexion sur /admin). Pour les visiteurs : rien, pas même le JS.
 */
export async function CmsEditorRoot() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;

  const state = await loadCmsState();
  const keys = Object.keys(contentFields) as ContentKey[];
  const values = Object.fromEntries(
    keys.map((key) => [key, resolveValue(state.values, key)]),
  );
  const customKeys = keys.filter(
    (key) =>
      JSON.stringify(values[key]) !== JSON.stringify(contentDefaults[key]),
  );

  // Réglages du catalogue (/reserver) : libellés lisibles dans la liste des
  // brouillons, et avertissement avant de publier le masquage d'un soin.
  const catalog = buildCatalog(localServices, state.values);
  const extraLabels: Record<string, string> = {
    "catalog.banner": "Annonce",
  };
  const hiding: string[] = [];
  for (const service of catalog.all) {
    const key = `catalog.service.${service.slug}`;
    extraLabels[key] = `${service.name} · affichage`;
    if (state.draftKeys.includes(key) && !service.settingsVisible)
      hiding.push(service.name);
    for (const v of service.variants)
      extraLabels[`catalog.variant.${v.simplybookId}`] =
        `${service.name} ${formatDuration(v.durationMinutes)} · tarif`;
  }
  const publishWarning = hiding.length
    ? `${hiding.join(", ")} ${hiding.length > 1 ? "seront masqués" : "sera masqué"} : retiré${hiding.length > 1 ? "s" : ""} des menus, de l'accueil, des tarifs et des cartes cadeaux, et ${hiding.length > 1 ? "leurs pages redirigent" : "sa page redirige"} vers « Soins et tarifs ».`
    : null;

  return (
    <CmsEditor
      extraLabels={extraLabels}
      publishWarning={publishWarning}
      fields={contentFields}
      values={values}
      draftKeys={state.draftKeys}
      customKeys={customKeys}
      editor={state.editor}
    />
  );
}
