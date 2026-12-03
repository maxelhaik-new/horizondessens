import { expect, type Locator, type Page, test } from "@playwright/test";

import { adminClient } from "./env";

/*
 * Édition du catalogue des soins dans /reserver (mode édition) : prix,
 * promo, durée, visibilité, annonce. Brouillons seulement, jamais publiés.
 * Après chaque test, les brouillons `catalog.*` créés sont supprimés.
 */

test.describe.configure({ mode: "serial" });

const ids = { kobido60: 25, calme: 27, cinq: 28 } as const;

const variant = (page: Page, id: number) => page.getByTestId(`variante-${id}`);
const unpublished = (scope: Locator) => scope.getByText("Non publié");

/** Attend la fin de l'enregistrement d'un bloc (`aria-busy`). */
const saved = (scope: Locator) =>
  expect(scope).toHaveAttribute("aria-busy", "false");

/** Saisit une valeur dans un champ en euros et la valide (Entrée). */
async function setEuros(field: Locator, value: string) {
  await field.fill(value);
  await field.press("Enter");
}

/** Déplie l'annonce si elle est repliée (éteinte). */
async function expandAnnouncement(editor: Locator) {
  const button = editor.getByRole("button", { name: "Rédiger l'annonce" });
  if (await button.isVisible()) await button.click();
}

/** Ouvre /reserver en mode édition, une fois la page interactive. */
async function openReserver(page: Page) {
  await page.goto("/reserver", { waitUntil: "networkidle" });
  await expect(page.getByTestId("annonce-editeur")).toBeVisible();
}

test.afterEach(async () => {
  // Brouillons d'avant le test : mis de côté par global-setup, restaurés à la fin.
  const { error } = await adminClient()
    .from("cms_drafts")
    .delete()
    .like("key", "catalog.%");
  if (error) throw error;
});

test("affiche l'édition : annonce, soins et formules", async ({ page }) => {
  await openReserver(page);
  await expect(page.getByTestId(/^soin-/)).toHaveCount(5);
  await expect(page.getByTestId(/^variante-/)).toHaveCount(6);
  await expect(page.getByTestId(/^visibilite-/)).toHaveCount(5);
  // Les boutons « Réserver » de la liste laissent la place aux réglages.
  await expect(
    page.locator("#soins").getByRole("link", { name: /^Réserver/ }),
  ).toHaveCount(0);
});

test("prix : brouillon, repris partout, puis retour au prix publié", async ({
  page,
}) => {
  await openReserver(page);
  const row = variant(page, ids.kobido60);
  await setEuros(row.getByLabel("Prix, Kobido 1h", { exact: true }), "105");
  await saved(row);
  await expect(unpublished(row)).toBeVisible();

  // Liste des brouillons de la barre d'édition : libellé lisible.
  await page.getByRole("button", { name: /modification/ }).click();
  await expect(page.getByText("Kobido 1h · tarif")).toBeVisible();

  await page.goto("/");
  await expect(
    page.locator("#soins").getByText("1h · 105 €").first(),
  ).toBeVisible();
  await page.goto("/kobido");
  await expect(page.getByText("105 €").first()).toBeVisible();

  await openReserver(page);
  const again = variant(page, ids.kobido60);
  await setEuros(again.getByLabel("Prix, Kobido 1h", { exact: true }), "100");
  await expect(unpublished(again)).toHaveCount(0);
});

test("promo : contrôles, puis prix barré sur le site", async ({ page }) => {
  await openReserver(page);
  const row = variant(page, ids.cinq);
  const name = "Massage des 5 Continents 1h15";

  // Activer sans prix promo : refusé, le champ prend le focus.
  await row.getByRole("switch", { name: `Promotion, ${name}` }).click();
  await expect(row.getByRole("alert")).toContainText("prix promo");

  const promo = row.getByLabel(`Prix promo, ${name}`);
  await setEuros(promo, "140");
  await expect(row.getByRole("alert")).toContainText("inférieur");

  await setEuros(promo, "115");
  await expect(unpublished(row)).toBeVisible();
  await expect(row.getByRole("alert")).toHaveCount(0);
  await row.getByRole("switch", { name: `Promotion, ${name}` }).click();
  await saved(row);
  await expect(
    row.getByRole("switch", { name: `Promotion, ${name}` }),
  ).toHaveAttribute("aria-checked", "true");

  await page.goto("/massage-5-continents");
  const hero = page.locator("section").first();
  await expect(hero.locator("s")).toContainText("135 €");
  await expect(hero).toContainText("115 €");

  await page.goto("/");
  await expect(page.locator("#soins s").first()).toContainText("135 €");
});

test("durée : bloquée tant que SimplyBook ne l'a pas", async ({ page }) => {
  await openReserver(page);
  const row = variant(page, ids.calme);
  const duration = row.getByLabel("Durée, Calme et harmonie 1h15");
  await duration.selectOption("90");
  await expect(row.getByRole("alert")).toContainText(
    "Dans SimplyBook, cette prestation dure 1h15",
  );
  await expect(duration).toHaveValue("75");
  await expect(unpublished(row)).toHaveCount(0);
});

test("masquer un soin : retiré du site, page signalée, publication à confirmer", async ({
  page,
}) => {
  await openReserver(page);
  const toggle = page.getByTestId("visibilite-jambes-legeres");
  await toggle.getByRole("switch").click();
  await saved(toggle);
  await expect(toggle.getByText("Masqué")).toBeVisible();
  await expect(unpublished(toggle)).toBeVisible();

  await page.goto("/");
  const footerSoins = page.getByRole("navigation", { name: "Soins" });
  await expect(footerSoins.getByRole("link")).toHaveCount(4);
  await expect(
    footerSoins.getByRole("link", { name: "Jambes légères" }),
  ).toHaveCount(0);
  await expect(
    page.locator("#soins").getByRole("heading", { name: "Jambes légères" }),
  ).toHaveCount(0);

  // Sous-menu « Soins » de l'en-tête.
  await page.getByRole("button", { name: "Soins", exact: true }).click();
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Jambes légères" }),
  ).toHaveCount(0);

  // Les éditeurs voient encore la page, signalée.
  await page.goto("/jambes-legeres-reflexologie-plantaire");
  await expect(page.getByRole("status")).toContainText("Soin masqué");

  // « Publier » demande confirmation ; on ne publie pas.
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toContainText("Jambes légères sera masqué");
  await dialog.getByRole("button", { name: "Revoir" }).click();
  await expect(dialog).toHaveCount(0);
});

test("au moins un soin reste visible", async ({ page }) => {
  await openReserver(page);
  const slugs = [
    "kobido",
    "calme-et-harmonie",
    "5-continents",
    "jambes-legeres",
  ];
  for (const slug of slugs) {
    const toggle = page.getByTestId(`visibilite-${slug}`);
    await toggle.getByRole("switch").click();
    await expect(toggle.getByText("Masqué")).toBeVisible();
    await expect(unpublished(toggle)).toBeVisible();
  }
  const last = page.getByTestId("visibilite-rituel-horizon");
  await last.getByRole("switch").click();
  await expect(last.getByRole("alert")).toContainText(
    "Au moins un soin doit rester visible",
  );
  await expect(last.getByRole("switch")).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("un seul clic suffit, même juste après une saisie", async ({ page }) => {
  await openReserver(page);
  const row = variant(page, ids.cinq);
  const name = "Massage des 5 Continents 1h15";
  const promoSwitch = row.getByRole("switch", { name: `Promotion, ${name}` });

  // Saisie du prix promo puis clic DIRECT sur l'interrupteur (le champ
  // s'enregistre en perdant le focus, pendant le clic).
  await row.getByLabel(`Prix promo, ${name}`).fill("115");
  await promoSwitch.click();
  await expect(promoSwitch).toHaveAttribute("aria-checked", "true");
  await saved(row);
  await expect(promoSwitch).toHaveAttribute("aria-checked", "true");

  // Deux clics rapides sur la visibilité : retour à l'état de départ.
  const visibility = page.getByTestId("visibilite-calme-et-harmonie");
  const visibleSwitch = visibility.getByRole("switch");
  await visibleSwitch.click();
  await expect(visibility.getByText("Masqué")).toBeVisible();
  await visibleSwitch.click();
  await expect(visibility.getByText("Visible")).toBeVisible();
  await saved(visibility);
  await expect(visibleSwitch).toHaveAttribute("aria-checked", "true");

  // Après rechargement : la promo est enregistrée, la visibilité inchangée.
  await openReserver(page);
  await expect(
    variant(page, ids.cinq).getByRole("switch", {
      name: `Promotion, ${name}`,
    }),
  ).toHaveAttribute("aria-checked", "true");
  const again = page.getByTestId("visibilite-calme-et-harmonie");
  await expect(again.getByRole("switch")).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(unpublished(again)).toHaveCount(0);
});

test("annonce : titre requis, puis popup sur la page choisie", async ({
  page,
}) => {
  await openReserver(page);
  const editor = page.getByTestId("annonce-editeur");
  const toggle = editor.getByRole("switch");

  // Point de départ connu, quelle que soit l'annonce publiée : éteinte,
  // sans titre.
  if ((await toggle.getAttribute("aria-checked")) === "true") {
    await toggle.click();
    await saved(editor);
  }
  await expandAnnouncement(editor);
  await editor.getByLabel(/Titre/).fill("");
  await editor.getByLabel(/Titre/).press("Enter");
  await saved(editor);

  await toggle.click();
  await expect(editor.getByRole("alert")).toContainText("titre");
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  const title = "Noël au salon";
  const text = "Le Massage des 5 Continents à 115 € jusqu'au 24 décembre.";
  await editor.getByLabel(/Titre/).fill(title);
  await editor.getByLabel(/Texte/).fill(text);
  await editor.getByLabel("Page").selectOption({ label: "Carte cadeau" });
  await toggle.click();
  await saved(editor);
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(editor.getByText("Non publié")).toBeVisible();

  // Pas de popup ailleurs que sur la page choisie.
  await page.goto("/");
  await expect(page.locator("[data-annonce]")).toHaveCount(0);

  await page.goto("/carte-cadeau");
  const popup = page.getByRole("dialog", { name: title });
  await expect(popup).toBeVisible();
  await expect(popup).toContainText(text);
  await expect(
    popup.getByRole("link", { name: /Choisir ma carte/ }),
  ).toHaveAttribute("href", "#formules");
  await expect(
    popup.getByRole("link", { name: "Modifier l'annonce" }),
  ).toBeVisible();
  await popup.getByRole("button", { name: "Fermer l'annonce" }).click();
  await expect(popup).toHaveCount(0);
});

test("captures de l'interface (desktop et mobile)", async ({ page }) => {
  await openReserver(page);
  // Une promo et une annonce pour voir tous les états.
  const row = variant(page, ids.cinq);
  const name = "Massage des 5 Continents 1h15";
  await setEuros(row.getByLabel(`Prix promo, ${name}`), "115");
  await row.getByRole("switch", { name: `Promotion, ${name}` }).click();
  await saved(row);
  const editor = page.getByTestId("annonce-editeur");
  await expandAnnouncement(editor);
  await editor.getByLabel(/Titre/).fill("Noël au salon");
  await editor
    .getByLabel(/Texte/)
    .fill("Le Massage des 5 Continents à 115 € jusqu'au 24 décembre.");
  await editor
    .getByLabel("Page")
    .selectOption({ label: "Massage des 5 Continents" });
  await saved(editor);
  if (
    (await editor.getByRole("switch").getAttribute("aria-checked")) !== "true"
  )
    await editor.getByRole("switch").click();
  await saved(editor);

  await page.screenshot({
    path: "test-results/catalogue/reserver-edition-haut.png",
  });
  await page.getByTestId("soin-5-continents").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({
    path: "test-results/catalogue/reserver-edition-soin.png",
  });
  await page.goto("/massage-5-continents", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({
    path: "test-results/catalogue/5-continents-annonce.png",
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/massage-5-continents", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({
    path: "test-results/catalogue/5-continents-annonce-mobile.png",
  });
  await openReserver(page);
  await page.getByTestId("soin-5-continents").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({
    path: "test-results/catalogue/reserver-edition-mobile.png",
  });
});

test.describe("visiteur (sans compte)", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("annonce publiée : au défilement, une fois par visite", async ({
    page,
  }) => {
    const { data } = await adminClient()
      .from("cms_content")
      .select("value")
      .eq("key", "catalog.banner")
      .maybeSingle();
    const a = data?.value as
      | { active?: boolean; title?: string; text?: string; href?: string }
      | undefined;
    const title = (a?.title ?? a?.text ?? "").trim();
    test.skip(!a?.active || !title || !a.href, "Aucune annonce publiée.");

    await page.goto(a!.href!, { waitUntil: "networkidle" });
    const popup = page.locator("[data-annonce]");
    await page.waitForTimeout(1500);
    await expect(popup).toHaveCount(0);

    await page.mouse.wheel(0, 800);
    await expect(popup).toBeVisible();
    await expect(popup).toContainText(title);
    // Pas de lien d'édition pour un visiteur.
    await expect(popup.getByRole("link", { name: /Modifier/ })).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(popup).toHaveCount(0);
    await page.reload({ waitUntil: "networkidle" });
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(1500);
    await expect(popup).toHaveCount(0);
  });
});
