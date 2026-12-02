/**
 * Carte cadeau générique à imprimer au salon (vendue sur place par Élodie).
 * Même recto que la carte vendue en ligne (src/lib/gift-card/pdf.ts), mais
 * sans aucun texte propre à une commande : chaque information est un champ
 * à remplir, toutes au verso, sur fond clair (le recto n'a rien à écrire).
 * Les champs sont aussi des champs de formulaire PDF : on peut les taper
 * avant d'imprimer, ou imprimer la carte vierge et écrire à la main.
 * Sorties : assets/carte-cadeau-imprimable/carte-cadeau-a-remplir.pdf
 * (+ aperçus PNG du recto et du verso).
 * Usage : npx tsx --conditions=react-server scripts/gift-card-blank.mts
 */
import { execFileSync } from "node:child_process";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import fontkit from "@pdf-lib/fontkit";
import {
  PDFDocument,
  type PDFFont,
  type PDFPage,
  StandardFonts,
} from "pdf-lib";

import { cardLayout as L } from "@/lib/gift-card/card-face";
import {
  drawTracked,
  hex,
  roundedRect,
  trackedWidth,
} from "@/lib/gift-card/pdf";
import { site } from "@/lib/site";

const ROOT = process.cwd();
const ASSETS = path.join(ROOT, "src/lib/gift-card/assets");
const OUT = path.join(ROOT, "assets/carte-cadeau-imprimable");
const FILE = "carte-cadeau-a-remplir";

const W = 595.28;
const H = (W * L.height) / L.width;
const k = W / L.width;

const C = {
  paper: hex("#fbf6f5"),
  panel: hex("#f3e7e2"),
  ink: hex("#1a110f"),
  soft: hex("#525252"),
  accent: hex("#925443"),
  accentText: hex("#7a483a"),
  line: hex("#b98a7c"),
};

const read = (file: string) => readFile(path.join(ASSETS, file));

const pdf = await PDFDocument.create();
pdf.registerFontkit(fontkit);
pdf.setTitle(`Carte cadeau ${site.name} · à remplir`);
pdf.setAuthor(site.name);
pdf.setCreator(site.name);
pdf.setProducer(site.name);
pdf.setLanguage("fr-FR");

const [serifItalic, sans, sansBold] = await Promise.all([
  pdf.embedFont(await read("goudy-italic.woff"), { subset: true }),
  pdf.embedFont(await read("source-sans-3-400.woff"), { subset: true }),
  pdf.embedFont(await read("source-sans-3-600.woff"), { subset: true }),
]);
const [cardFace, logo] = await Promise.all([
  pdf.embedJpg(await read("carte-fond.jpg")),
  pdf.embedPng(await read("logo-encre.png")),
]);
// Police des champs saisis : standard (accents compris), toujours complète.
const fieldFont = await pdf.embedFont(StandardFonts.Helvetica);
const form = pdf.getForm();

/** Petite étiquette en capitales espacées. */
function label(page: PDFPage, text: string, x: number, y: number, size = 7) {
  drawTracked(page, text, {
    x,
    y,
    font: sansBold,
    size,
    tracking: size * 0.2,
    color: C.accentText,
  });
}

/**
 * Ligne d'écriture + champ de formulaire posé dessus (transparent, sans
 * bordure : imprimée vierge, la carte ne montre que la ligne).
 */
function field(
  page: PDFPage,
  name: string,
  opts: {
    x: number;
    y: number;
    width: number;
    size?: number;
    lines?: number;
    gap?: number;
  },
) {
  const { x, y, width, size = 12, lines = 1, gap = 20 } = opts;
  for (let i = 0; i < lines; i++) {
    page.drawLine({
      start: { x, y: y - i * gap },
      end: { x: x + width, y: y - i * gap },
      thickness: 0.6,
      color: C.line,
      opacity: 0.7,
    });
  }
  const f = form.createTextField(name);
  if (lines > 1) f.enableMultiline();
  const height = lines > 1 ? gap * (lines - 1) + gap - 2 : gap - 2;
  f.addToPage(page, {
    x,
    y: y - (lines - 1) * gap + 2,
    width,
    height,
    font: fieldFont,
    textColor: C.ink,
    borderWidth: 0,
    // Clés présentes mais vides : pdf-lib met sinon un fond blanc et un cadre.
    backgroundColor: undefined,
    borderColor: undefined,
  });
  f.setFontSize(size);
}

/* ---------- Recto : visuel de la carte, rien à écrire ---------- */
const face = pdf.addPage([W, H]);
face.drawImage(cardFace, { x: 0, y: 0, width: W, height: H });

// Accroche générique (la durée s'écrit au verso), rapprochée du titre.
const tagline = "un moment rien que pour vous";
const tSize = L.tagline.size * k;
const tBaseline = 592;
face.drawText(tagline, {
  x: L.tagline.cx * k - serifItalic.widthOfTextAtSize(tagline, tSize) / 2,
  y: H - tBaseline * k,
  size: tSize,
  font: serifItalic,
  color: hex(L.tagline.color),
  opacity: L.tagline.opacity,
});

// Filet doré court sous l'accroche.
face.drawLine({
  start: { x: (L.width / 2 - 40) * k, y: H - 656 * k },
  end: { x: (L.width / 2 + 40) * k, y: H - 656 * k },
  thickness: 0.6,
  color: hex(L.foil.dark),
  opacity: 0.8,
});

// Pied du recto : infos discrètes en capitales espacées, sur une ligne.
const infoSize = 17 * k;
const infoTracking = 4.5 * k;
const infoBaseline = H - 900 * k;
const info = (text: string, align: "left" | "center" | "right") => {
  const w = trackedWidth(text, sans, infoSize, infoTracking);
  const x =
    align === "left"
      ? 120 * k
      : align === "right"
        ? 1410 * k - w
        : (L.width / 2) * k - w / 2;
  drawTracked(face, text, {
    x,
    y: infoBaseline,
    font: sans,
    size: infoSize,
    tracking: infoTracking,
    color: hex(L.code.color),
    opacity: 0.72,
  });
};
info("KOBIDO · MASSAGES BIEN-ÊTRE", "left");
info(site.address.city.toUpperCase(), "center");
info(site.url.replace("https://", "").toUpperCase(), "right");

/* ---------- Verso : tous les champs, sur papier ---------- */
const back = pdf.addPage([W, H]);
back.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C.paper });

const x0 = 40;
const colW = 318;
const logoW = 150;
const logoH = (logoW * logo.height) / logo.width;
back.drawImage(logo, { x: x0, y: H - 38 - logoH, width: logoW, height: logoH });
const step = 50;
let y = H - 100;
label(back, "OFFERT À", x0, y);
field(back, "offert_a", { x: x0, y: y - 24, width: colW, size: 13 });

y -= step;
label(back, "PRESTATION", x0, y);
field(back, "prestation", { x: x0, y: y - 24, width: colW });

y -= step;
label(back, "DE LA PART DE", x0, y);
field(back, "de_la_part_de", { x: x0, y: y - 24, width: colW });

y -= step;
label(back, "UN PETIT MOT", x0, y);
// Une ligne = un champ : le texte tapé reste posé sur ses lignes.
for (let i = 0; i < 3; i++) {
  field(back, `petit_mot_${i + 1}`, { x: x0, y: y - 24 - i * 22, width: colW });
}

const footer = (text: string, at: number) =>
  back.drawText(text, { x: x0, y: at, size: 8, font: sans, color: C.soft });
footer(
  `${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
  42,
);
footer(`${site.url.replace("https://", "")} · ${site.phone.display}`, 30);

// Panneau clair : numéro, validité, réservation.
const pW = 196;
const pX = W - 18 - pW;
const pTop = H - 18;
back.drawSvgPath(roundedRect(pW, H - 36, 20), {
  x: pX,
  y: pTop,
  color: C.panel,
});
const px = pX + 22;
const pInner = pW - 44;

let py = pTop - 38;
label(back, "NUMÉRO", px, py, 6.8);
field(back, "numero", { x: px, y: py - 22, width: pInner });
py -= 50;
label(back, "ÉMISE LE", px, py, 6.8);
field(back, "emise_le", { x: px, y: py - 22, width: pInner });
py -= 50;
label(back, "VALABLE JUSQU'AU", px, py, 6.8);
field(back, "valable_jusqu_au", { x: px, y: py - 22, width: pInner });

let by = 128;
label(back, "POUR RÉSERVER", px, by, 6.8);
by -= 21;
back.drawText(site.phone.display, {
  x: px,
  y: by,
  size: 19,
  font: serifItalic,
  color: C.ink,
});
by -= 13;
back.drawText(`ou ${site.url.replace("https://", "")}/reserver`, {
  x: px,
  y: by,
  size: 8,
  font: sans,
  color: C.soft,
});

function wrap(text: string, font: PDFFont, size: number, max: number) {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= max) line = next;
    else {
      out.push(line);
      line = word;
    }
  }
  return [...out, line];
}
let cy = 40;
for (const line of wrap(
  "Valable 6 mois, en une fois, pour la séance indiquée. Non remboursable. À présenter au salon le jour du soin.",
  sans,
  6.8,
  pInner,
).reverse()) {
  back.drawText(line, { x: px, y: cy, size: 6.8, font: sans, color: C.soft });
  cy += 9.5;
}

form.updateFieldAppearances(fieldFont);

await mkdir(OUT, { recursive: true });
const pdfPath = path.join(OUT, `${FILE}.pdf`);
await writeFile(pdfPath, await pdf.save());

// Aperçus PNG du recto et du verso (rendu macOS).
const tmp = path.join(OUT, ".tmp");
await mkdir(tmp, { recursive: true });
for (const [i, side] of [
  [1, "recto"],
  [2, "verso"],
] as const) {
  const one = await PDFDocument.create();
  const [p] = await one.copyPages(
    await PDFDocument.load(await readFile(pdfPath)),
    [i - 1],
  );
  one.addPage(p);
  const onePath = path.join(tmp, `${side}.pdf`);
  await writeFile(onePath, await one.save());
  execFileSync("qlmanage", ["-t", "-s", "1600", "-o", tmp, onePath], {
    stdio: "ignore",
  });
  await rename(`${onePath}.png`, path.join(OUT, `apercu-${side}.png`));
}
await rm(tmp, { recursive: true, force: true });
console.log("ok →", path.relative(ROOT, pdfPath));
