import type { Lang } from "../i18n";

export type PageId = "article" | "methods";
/** Where each page is, in each language. */
export const pagePath = (page: PageId, lang: Lang): string => import.meta.env.BASE_URL
  + (page === "methods" ? (lang === "en" ? "en/methodology/" : "metodologia/") : lang === "en" ? "en/" : "");
/** The reader's birth year, kept when going from one page to the other. */
export const yearQuery = (): string => {
  const y = new URLSearchParams(location.search).get("y");
  return y && /^\d{4}$/.test(y) ? `?y=${y}` : "";
};
