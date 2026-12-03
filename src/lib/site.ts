/**
 * Données fixes du site (non éditables par Élodie) : identité, coordonnées,
 * réseaux. Les metas, menus et liens restent dans le code.
 */
export const site = {
  name: "Horizon des Sens",
  url: "https://horizondessens.fr",
  locale: "fr_FR",
  practitioner: "Élodie Poirier",
  email: "e.nguyen@horizondessens.fr",
  phone: { display: "06 76 95 90 03", href: "tel:+33676959003" },
  address: {
    street: "9 Quai des Maisons Blanches",
    postalCode: "37540",
    city: "Saint-Cyr-sur-Loire",
    country: "FR",
  },
  social: {
    instagram: "https://www.instagram.com/horizon.des.sens/",
    facebook: "https://www.facebook.com/horizondessens.fr/",
  },
  booking: {
    simplybookUrl: "https://horizondessens.simplybook.it",
  },
  /**
   * Horaires des rendez-vous, alignés sur l'agenda SimplyBook (03/12/2026) :
   * premiers soins à 9h, derniers à 17h, du lundi au samedi. Un soin d'1h15
   * commencé à 17h finit à 18h15, d'où la fermeture du JSON-LD. À garder en
   * accord avec les créneaux proposés par le module de réservation.
   */
  hours: {
    days: "Du lundi au samedi",
    slots: ["Rendez-vous de 9h à 17h"],
    /** Format schema.org (JSON-LD). */
    schema: [{ opens: "09:00", closes: "18:15" }],
    schemaDays: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
  },
  /** Informations légales (mentions légales, CGV, confidentialité). */
  legal: {
    /** Certificat INSEE (Sirene) d'Élodie, transmis le 24/11/2026. */
    legalName: "Élodie Poirier (nom d'usage Nguyen)",
    siren: "841 843 337",
    /** Établissement d'origine (Saint-Pierre-des-Corps) : un nouveau SIRET
     * sera attribué après déclaration du transfert à Saint-Cyr-sur-Loire. */
    siret: "841 843 337 00012",
    ape: "9604Z · Entretien corporel",
    status: "Entrepreneur individuel (EI)",
    vat: "TVA non applicable, article 293 B du Code général des impôts",
    host: {
      name: "Vercel Inc.",
      address: "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
      url: "https://vercel.com",
    },
    developer: {
      name: "Maxime Elhaik",
      email: "maxime.elhaik@gmail.com",
    },
    /** Date de dernière mise à jour des pages légales. */
    updatedAt: "24 novembre 2026",
  },
} as const;
