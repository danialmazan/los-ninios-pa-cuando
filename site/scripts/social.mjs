// Draws the images for sharing from the web exports, with the site's fonts and colours,
// and saves them with Playwright's Chrome:
//   public/social-es.png, public/social-en.png      1200×630, Open Graph and Twitter
//   ../exports/catalogue/made-from.json             the numbers they show, checked by src/content.test.ts
//   ../exports/catalogue/*.png                       5:3 cards for the danielalmazan.com catalogue (2000×1200, 960×576, 480×288)
// Usage: npm run social   (after the pipeline, whenever the latest year changes)
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { FONTS, loadFonts, madeFrom, site, strokes, tokens } from "./seal.mjs";

const C = { bg: "#E4EDE8", ink: "#14213F", guil: "#8FB0A8" }; // --bg, --ink and --guil in src/styles.css

const UNIT = { es: (y) => `hijos por mujer, ${y}`, en: (y) => `children per woman, ${y}` }; // as seal.unit in src/i18n.ts

/** The opening seal on a W×H canvas, with the latest children per woman in the middle and, if `unit`, its year under it.
 *  Everything stays inside the middle 2:1 band, which the catalogue may crop to. */
function design(W, H, lang, unit) {
  const s = (Math.min(H, W / 2) * (unit ? 0.43 : 0.47)) / 248, line = (0.45 + 0.3 * s) / s; // fine lines of about half a pixel at the smallest size
  return `<g transform="translate(${W / 2} ${H / 2}) scale(${s})">
    <g fill="none" stroke="${C.guil}" stroke-width="${line.toFixed(3)}">${strokes.map((d) => `<path d="${d}"/>`).join("")}</g>
    <text y="${unit ? 16 : 30}" text-anchor="middle" font-family="D" font-weight="600" font-size="${unit ? 88 : 96}" letter-spacing="-1.7" fill="${C.ink}">${tokens.tfr_latest[lang]}</text>
    ${unit ? `<text y="46" text-anchor="middle" font-family="B" font-weight="500" font-size="18" fill="${C.ink}">${UNIT[lang](tokens.latest_year[lang])}</text>` : ""}</g>`;
}

const html = (body, W, H) => `<!doctype html><meta charset="utf-8"><style>
${FONTS}
html,body{margin:0;background:${C.bg}}svg{display:block;font-variant-numeric:lining-nums}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</svg>`;

const browser = await chromium.launch({ channel: "chrome" });
const shot = async (out, W, H, lang, unit) => {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(html(design(W, H, lang, unit), W, H));
  await loadFonts(page);
  await page.screenshot({ path: out });
  await page.close();
  console.log(`ok ${out.replace(site, "")}`);
};

const catalogue = `${site}../exports/catalogue/`, slug = "los-ninios-pa-cuando";
mkdirSync(catalogue, { recursive: true });
for (const lang of ["es", "en"]) await shot(`${site}public/social-${lang}.png`, 1200, 630, lang, true);
// The catalogue shows the project's title and description beside the card, in either language.
await shot(`${catalogue}${slug}-lead.png`, 2000, 1200, "es", false);
await shot(`${catalogue}${slug}.png`, 960, 576, "es", false);
await shot(`${catalogue}${slug}-small.png`, 480, 288, "es", false);
await browser.close();
writeFileSync(`${catalogue}made-from.json`, madeFrom());
