import { defineConfig, devices } from "@playwright/test";

/**
 * Scénarios de l'édition du catalogue des soins (/reserver en mode édition).
 *
 * Ils tournent sur un serveur déjà lancé (`npm run dev`, port 3000) ou
 * `BASE_URL`, et sur le VRAI projet Supabase : un compte éditeur de test est
 * créé au début et supprimé à la fin (`global-setup.ts`, `global-teardown.ts`).
 * Les tests n'écrivent que des BROUILLONS `catalog.*`, ne publient jamais, et
 * les brouillons du catalogue d'avant le test sont restaurés à la fin.
 *
 * Variables (`.env.local`) : NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY,
 * SIMPLYBOOK_* (contrôle des durées). Lancer : `npm run test:catalogue`.
 */
export default defineConfig({
  testDir: "tests/catalogue",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  globalSetup: "./tests/catalogue/global-setup.ts",
  globalTeardown: "./tests/catalogue/global-teardown.ts",
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report/catalogue" }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    storageState: "tests/catalogue/.auth/editeur.json",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [{ name: "desktop", use: { ...devices["Desktop Safari"] } }],
});
