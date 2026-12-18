// What the image scripts (social.mjs and share.mjs) have in common: the exports, the fonts and the seal.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const site = fileURLToPath(new URL("..", import.meta.url));
const read = (f) => JSON.parse(readFileSync(`${site}../exports/web/v1/${f}`, "utf8"));
export const f01 = read("figures/f01.json"), f03 = read("figures/f03.json"), tokens = read("meta/tokens.json");

// The fonts go inside the page: a page set from a string cannot read local files.
const font = (p) => `data:font/woff2;base64,${readFileSync(`${site}node_modules/@fontsource-variable/${p}`).toString("base64")}`;
export const FONTS = `@font-face{font-family:D;src:url(${font("ibarra-real-nova/files/ibarra-real-nova-latin-wght-normal.woff2")});font-weight:400 700}
@font-face{font-family:B;src:url(${font("commissioner/files/commissioner-latin-wght-normal.woff2")});font-weight:100 900}`;

/** Loads both fonts before a picture is taken, and stops if either is missing. */
export const loadFonts = async (page) => {
  const fonts = await page.evaluate(() => Promise.all(["600 88px D", "500 18px B"].map((f) => document.fonts.load(f).then((l) => l.length))));
  if (fonts.includes(0)) throw new Error(`a font did not load: ${fonts}`);
};

const COPIES = 8, RADIUS = 122, SCALE = 0.62;
/** One closed curve per year, its births at each age repeated around a circle (as Seal.tsx). It fits inside a radius of 248. */
export const strokes = f03.rate.all.map((rate, i) => {
  const n = rate.length, pts = [];
  for (let c = 0; c < COPIES; c++) for (let j = 0; j < n; j++) {
    const a = ((c + j / n) / COPIES) * 2 * Math.PI + i * 0.0155, r = RADIUS + SCALE * rate[j];
    pts.push(`${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
});

/** The numbers the images of social.mjs show, saved beside them so that src/content.test.ts can tell when they need drawing again. */
export const madeFrom = () => `${JSON.stringify({ tfr_latest: tokens.tfr_latest.value, latest_year: tokens.latest_year.value, seal_years: [f03.year[0], f03.year.at(-1)] }, null, 2)}\n`;
