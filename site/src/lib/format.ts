import type { Lang } from "../i18n";

/** Groups thousands with the language's separator (four-digit numbers too, as in the press). */
export function num(v: number, lang: Lang, digits = 0): string {
  const [int, dec] = Math.abs(v).toFixed(digits).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",");
  return (v < 0 ? "−" : "") + grouped + (dec ? (lang === "es" ? "," : ".") + dec : "");
}

/** Percentages are stored as 0–100. Spanish puts a non-breaking space before the sign. */
export const pct = (v: number, lang: Lang, digits = 1) => `${num(v, lang, digits)}${lang === "es" ? " %" : "%"}`;
