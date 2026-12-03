import { defineConfig, devices } from "@playwright/test";

/**
 * Tests mobiles (adaptation du 26/11/2026) sur WebKit, le moteur de Safari.
 * Un seul profil, l'iPhone 18 Pro (décision de Maxime, 02/12/2026 : pas
 * d'iPhone SE), le même que le simulateur Xcode. Playwright ne le connaît
 * pas encore : profil de l'iPhone 17 Pro (même écran, 402 × 874 points,
 * densité 3) avec un user agent iOS 27.
 * Ils visent un serveur déjà lancé (`npm run dev`, port 3000) ou
 * `BASE_URL`. Lancer : `npm run test:mobile`.
 */
export default defineConfig({
  testDir: "tests/mobile",
  timeout: 60_000,
  fullyParallel: true,
  workers: 3,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "iphone-18-pro",
      use: {
        ...devices["iPhone 17 Pro"],
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1",
      },
    },
  ],
});
