import table from "@exports/meta/tokens.json";
import type { Lang } from "../i18n";
import { num } from "./format";

export interface Token { value: number; unit: string; es: string; en: string; source: string; status: string; provisional: boolean }
export const TOKENS = table as Record<string, Token>;

const SLOT = /\{([a-z0-9_]+)(?::(\d))?\}/g;

/** Fills the numbers in a text. `{id}` is the token as formatted by the pipeline, with its unit;
 *  `{id:0}` is the bare number with that many decimals ("49" in "49 of every 100 women"). */
export function fill(text: string, lang: Lang): string {
  return text.replace(SLOT, (_, id: string, digits?: string) => {
    const t = TOKENS[id];
    if (!t) throw new Error(`Unknown token: ${id}`);
    return digits === undefined ? t[lang].replace(" %", " %") : num(t.value, lang, Number(digits));
  });
}

/** Words marked in the texts, as [later:más tarde]. */
export const PARTS = ["later", "fewer", "none"];
/** The text without its marks, for menus and images. */
export const plain = (text: string) => text.replace(/\[\w+:([^\]]+)\]/g, "$1");
export const marksIn = (text: string) => [...text.matchAll(/\[(\w+):/g)].map((m) => m[1]);

export const tokensIn = (text: string) => [...text.matchAll(SLOT)].map((m) => m[0]).sort();
