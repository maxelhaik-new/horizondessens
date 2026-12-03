import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

import { type FullConfig, webkit } from "@playwright/test";

import {
  adminClient,
  RUN_FILE,
  type RunInfo,
  STATE_DIR,
  STORAGE_STATE,
} from "./env";

/**
 * Crée un compte éditeur de test (supprimé par `global-teardown.ts`), met de
 * côté les brouillons `catalog.*` existants (restaurés à la fin), puis se connecte
 * par le vrai formulaire de /admin et enregistre la session.
 */
export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0].use.baseURL ?? "http://localhost:3000";
  const admin = adminClient();
  const email = `catalogue-e2e-${Date.now()}@test.horizondessens.fr`;
  const password = randomBytes(18).toString("base64url");

  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !created.user) throw error ?? new Error("Compte non créé.");
  const userId = created.user.id;

  const { error: editorError } = await admin
    .from("cms_editors")
    .insert({ user_id: userId });
  if (editorError) throw editorError;

  const { data: drafts, error: draftsError } = await admin
    .from("cms_drafts")
    .select("key, value")
    .like("key", "catalog.%");
  if (draftsError) throw draftsError;

  await mkdir(STATE_DIR, { recursive: true });
  const run: RunInfo = { userId, drafts: drafts ?? [] };
  await writeFile(RUN_FILE, JSON.stringify(run, null, 2));

  // Les scénarios partent d'un catalogue sans brouillon (ceux d'avant le
  // test sont gardés dans RUN_FILE et restaurés par `global-teardown.ts`).
  const { error: clearError } = await admin
    .from("cms_drafts")
    .delete()
    .like("key", "catalog.%");
  if (clearError) throw clearError;

  const browser = await webkit.launch();
  const page = await browser.newPage({ baseURL });
  // Serveur de dev : la première compilation de /admin peut être lente.
  await page.goto("/admin", { waitUntil: "networkidle", timeout: 90_000 });
  const form = page
    .locator("form")
    .filter({ has: page.locator('input[name="password"]') })
    .first();
  await form.locator('input[name="email"]').fill(email);
  await form.locator('input[name="password"]').fill(password);
  await form.getByRole("button", { name: "Se connecter" }).click();
  await page.waitForURL((url) => url.pathname === "/", { timeout: 90_000 });
  await page.context().storageState({ path: STORAGE_STATE });
  await browser.close();
}
