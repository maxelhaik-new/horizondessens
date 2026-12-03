/**
 * Tests unitaires du catalogue des soins (src/services/catalog/model.ts) et
 * des fonctions qui en dépendent (prix affichés, navigation, bandeau).
 * Aucun accès réseau. Lancement : `npm run test:unit`.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  buildCatalog,
  catalogKey,
  defaultAnnouncement,
  isCatalogKey,
  parseAnnouncementSettings,
  parseServiceSettings,
  parseVariantSettings,
  validateAnnouncementSettings,
  validateVariantSettings,
  variantSettingsOf,
  type VariantSettings,
} from "../src/services/catalog/model";
import { describeVariant, formatVariant } from "../src/services/format";
import { localServices } from "../src/services/local-services";
import {
  announcementPages,
  hiddenServicePaths,
  soinsNavOf,
} from "../src/services/pages";

const settings = (over: Partial<VariantSettings> = {}): VariantSettings => ({
  durationMinutes: 75,
  priceEuros: 135,
  visible: true,
  promoPriceEuros: null,
  promoActive: false,
  ...over,
});

/** 5 Continents 1h15 = prestation SimplyBook 28 ; Kobido 1h = 25. */
const FIVE = 28;
const KOBIDO_60 = 25;

describe("clés du catalogue", () => {
  test("forme des clés, compatible avec le CMS", () => {
    assert.equal(catalogKey.service("kobido"), "catalog.service.kobido");
    assert.equal(catalogKey.variant(28), "catalog.variant.28");
    assert.equal(catalogKey.announcement, "catalog.banner");
    const cmsKey = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
    for (const key of [
      catalogKey.service("5-continents"),
      catalogKey.variant(30),
      catalogKey.announcement,
    ])
      assert.match(key, cmsKey);
    assert.ok(isCatalogKey("catalog.banner"));
    assert.ok(!isCatalogKey("home.hero.title"));
  });
});

describe("lecture des valeurs stockées", () => {
  test("réglages valides", () => {
    assert.deepEqual(parseServiceSettings({ visible: false }), {
      visible: false,
    });
    assert.deepEqual(parseVariantSettings(settings()), settings());
    const a = { active: true, title: "Noël", text: "Détail", href: "/kobido" };
    assert.deepEqual(parseAnnouncementSettings(a), a);
  });

  test("annonce : l'ancienne forme (bandeau) reste lisible", () => {
    assert.deepEqual(
      parseAnnouncementSettings({
        active: true,
        text: "Noël",
        href: "/reserver",
      }),
      { active: true, title: "Noël", text: "", href: "/reserver" },
    );
  });

  test("valeurs mal formées rejetées (repli sur le code)", () => {
    assert.equal(parseServiceSettings({ visible: "non" }), null);
    assert.equal(parseServiceSettings(null), null);
    assert.equal(
      parseVariantSettings({ ...settings(), priceEuros: 12.5 }),
      null,
    );
    assert.equal(parseVariantSettings({ ...settings(), promoActive: 1 }), null);
    assert.equal(parseVariantSettings([]), null);
    assert.equal(
      parseAnnouncementSettings({ active: true, text: 3, href: "/" }),
      null,
    );
    assert.equal(
      parseAnnouncementSettings({
        active: true,
        title: 1,
        text: "",
        href: "/",
      }),
      null,
    );
  });
});

describe("validation des saisies", () => {
  test("réglages corrects", () => {
    assert.deepEqual(validateVariantSettings(settings()), []);
    assert.deepEqual(
      validateVariantSettings(
        settings({ promoPriceEuros: 115, promoActive: true }),
      ),
      [],
    );
  });

  test("prix", () => {
    assert.equal(
      validateVariantSettings(settings({ priceEuros: 0 })).length,
      1,
    );
    assert.equal(
      validateVariantSettings(settings({ priceEuros: 5000 })).length,
      1,
    );
  });

  test("promo : prix requis pour l'activer, et inférieur au prix normal", () => {
    assert.match(
      validateVariantSettings(settings({ promoActive: true })).join(),
      /prix promo/i,
    );
    assert.match(
      validateVariantSettings(settings({ promoPriceEuros: 135 })).join(),
      /inférieur/,
    );
    // Prix promo gardé, promo éteinte : valide.
    assert.deepEqual(
      validateVariantSettings(settings({ promoPriceEuros: 100 })),
      [],
    );
  });

  test("durée : bornes, pas de 5 min, pas de doublon dans le soin", () => {
    assert.equal(
      validateVariantSettings(settings({ durationMinutes: 72 })).length,
      1,
    );
    assert.equal(
      validateVariantSettings(settings({ durationMinutes: 300 })).length,
      1,
    );
    assert.match(
      validateVariantSettings(settings({ durationMinutes: 60 }), [60]).join(),
      /déjà/,
    );
  });

  test("annonce", () => {
    const pages = ["/reserver", "/kobido"];
    const ok = { active: true, title: "Noël", text: "", href: "/kobido" };
    assert.deepEqual(validateAnnouncementSettings(ok, pages), []);
    assert.match(
      validateAnnouncementSettings({ ...ok, title: "  " }, pages).join(),
      /titre/i,
    );
    assert.match(
      validateAnnouncementSettings(
        { ...ok, title: "x".repeat(61) },
        pages,
      ).join(),
      /60/,
    );
    assert.match(
      validateAnnouncementSettings(
        { ...ok, text: "x".repeat(161) },
        pages,
      ).join(),
      /160/,
    );
    assert.match(
      validateAnnouncementSettings(
        { ...ok, href: "https://exemple.com" },
        pages,
      ).join(),
      /Page/,
    );
    // Éteinte, sans titre : valide (brouillon en cours de rédaction).
    assert.deepEqual(
      validateAnnouncementSettings({ ...ok, active: false, title: "" }, pages),
      [],
    );
  });
});

describe("catalogue construit", () => {
  test("sans réglage : les soins du code, tous visibles", () => {
    const catalog = buildCatalog(localServices, {});
    assert.equal(catalog.services.length, localServices.length);
    const kobido = catalog.find("kobido")!;
    assert.deepEqual(
      kobido.variants.map((v) => [v.durationMinutes, v.priceEuros]),
      [
        [60, 100],
        [75, 120],
      ],
    );
    assert.ok(kobido.variants.every((v) => !v.onPromo && v.visible));
    assert.equal(catalog.announcement, null);
    assert.deepEqual(catalog.announcementSettings, defaultAnnouncement);
  });

  test("prix et durée modifiés", () => {
    const catalog = buildCatalog(localServices, {
      [catalogKey.variant(FIVE)]: settings({
        durationMinutes: 90,
        priceEuros: 140,
      }),
    });
    const v = catalog.find("5-continents")!.variants[0];
    assert.equal(v.durationMinutes, 90);
    assert.equal(v.priceEuros, 140);
    assert.equal(v.regularPriceEuros, 140);
  });

  test("promo active : prix affiché = prix promo", () => {
    const catalog = buildCatalog(localServices, {
      [catalogKey.variant(FIVE)]: settings({
        promoPriceEuros: 115,
        promoActive: true,
      }),
    });
    const v = catalog.find("5-continents")!.variants[0];
    assert.equal(v.onPromo, true);
    assert.equal(v.priceEuros, 115);
    assert.equal(v.regularPriceEuros, 135);
    assert.equal(formatVariant(v), "1h15 · 115 €");
    assert.equal(describeVariant(v), "1h15 · 115 € au lieu de 135 €");
  });

  test("promo éteinte : prix normal, prix promo conservé", () => {
    const catalog = buildCatalog(localServices, {
      [catalogKey.variant(FIVE)]: settings({ promoPriceEuros: 115 }),
    });
    const v = catalog.find("5-continents")!.variants[0];
    assert.equal(v.onPromo, false);
    assert.equal(v.priceEuros, 135);
    assert.equal(v.promoPriceEuros, 115);
    assert.deepEqual(variantSettingsOf(v), settings({ promoPriceEuros: 115 }));
  });

  test("valeur invalide ignorée", () => {
    const catalog = buildCatalog(localServices, {
      [catalogKey.variant(FIVE)]: { priceEuros: "gratuit" },
    });
    assert.equal(catalog.find("5-continents")!.variants[0].priceEuros, 135);
  });

  test("soin masqué : absent des soins visibles, présent pour l'édition", () => {
    const catalog = buildCatalog(localServices, {
      [catalogKey.service("jambes-legeres")]: { visible: false },
    });
    assert.equal(catalog.find("jambes-legeres"), undefined);
    assert.equal(catalog.isVisible("jambes-legeres"), false);
    assert.equal(catalog.services.length, localServices.length - 1);
    const any = catalog.findAny("jambes-legeres")!;
    assert.equal(any.visible, false);
    assert.equal(any.settingsVisible, false);
  });

  test("formule masquée : retirée du soin ; toutes masquées = soin masqué", () => {
    const one = buildCatalog(localServices, {
      [catalogKey.variant(KOBIDO_60)]: settings({
        durationMinutes: 60,
        priceEuros: 100,
        visible: false,
      }),
    });
    assert.deepEqual(
      one.find("kobido")!.variants.map((v) => v.durationMinutes),
      [75],
    );
    assert.equal(one.findAny("kobido")!.variants.length, 2);

    const all = buildCatalog(localServices, {
      [catalogKey.variant(FIVE)]: settings({ visible: false }),
    });
    assert.equal(all.find("5-continents"), undefined);
    assert.equal(all.findAny("5-continents")!.settingsVisible, true);
  });

  test("fourchette de prix : soins visibles, promos comprises", () => {
    assert.deepEqual(buildCatalog(localServices, {}).priceRange(), [100, 135]);
    const promo = buildCatalog(localServices, {
      [catalogKey.variant(FIVE)]: settings({
        promoPriceEuros: 90,
        promoActive: true,
      }),
    });
    assert.deepEqual(promo.priceRange(), [90, 120]);
    const hidden = buildCatalog(localServices, {
      [catalogKey.service("5-continents")]: { visible: false },
    });
    assert.deepEqual(hidden.priceRange(), [100, 120]);
  });

  test("abonnement : prix normal du Kobido moins 10 €, hors promo", () => {
    assert.deepEqual(buildCatalog(localServices, {}).subscription(), {
      perSessionEuros: 90,
      regularEuros: 100,
    });
    const changed = buildCatalog(localServices, {
      [catalogKey.variant(KOBIDO_60)]: settings({
        durationMinutes: 60,
        priceEuros: 110,
        promoPriceEuros: 80,
        promoActive: true,
      }),
    });
    assert.deepEqual(changed.subscription(), {
      perSessionEuros: 100,
      regularEuros: 110,
    });
    const hidden = buildCatalog(localServices, {
      [catalogKey.service("kobido")]: { visible: false },
    });
    assert.equal(hidden.subscription(), null);
  });

  test("annonce : affichée seulement si active et titrée", () => {
    const key = catalogKey.announcement;
    const on = buildCatalog(localServices, {
      [key]: {
        active: true,
        title: " Noël ",
        text: " Offre ",
        href: "/kobido",
      },
    });
    assert.deepEqual(on.announcement, {
      title: "Noël",
      text: "Offre",
      href: "/kobido",
    });
    const off = buildCatalog(localServices, {
      [key]: { active: false, title: "Noël", text: "", href: "/kobido" },
    });
    assert.equal(off.announcement, null);
    assert.equal(off.announcementSettings.title, "Noël");
  });
});

describe("navigation", () => {
  test("menus : soins visibles seulement ; pages masquées listées", () => {
    const catalog = buildCatalog(localServices, {
      [catalogKey.service("5-continents")]: { visible: false },
    });
    const nav = soinsNavOf(catalog.services);
    assert.ok(!nav.some((item) => item.href === "/massage-5-continents"));
    assert.ok(nav.some((item) => item.href === "/kobido"));
    assert.deepEqual(hiddenServicePaths(catalog.services), [
      "/massage-5-continents",
    ]);
    assert.deepEqual(
      hiddenServicePaths(buildCatalog(localServices, {}).services),
      [],
    );
  });

  test("pages de l'annonce : pages du site, chacune avec son bouton", () => {
    const pages = announcementPages();
    assert.ok(pages.every((p) => p.cta.label && p.cta.anchor.startsWith("#")));
    const hrefs = pages.map((l) => l.href);
    assert.ok(hrefs.includes("/carte-cadeau"));
    assert.ok(hrefs.includes("/reserver"));
    assert.ok(hrefs.includes("/kobido"));
    assert.ok(hrefs.every((href) => href.startsWith("/")));
    assert.equal(new Set(hrefs).size, hrefs.length);
  });
});
