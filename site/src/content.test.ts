/** Checks the texts against the pipeline's exports, so a data update can't leave a stale claim behind. */
import f03json from "@exports/figures/f03.json";
import f05json from "@exports/figures/f05.json";
import { describe, expect, it } from "vitest";
import type { F03, F05 } from "./data";
import { T } from "./i18n";
import { csvText } from "./lib/share";
import { fill, marksIn, PARTS, plain, TOKENS, tokensIn } from "./lib/tokens";

const f03 = f03json as unknown as F03, f05 = f05json as unknown as F05;
const v = (id: string) => TOKENS[id].value;
const at = <X>(list: X[], y: number) => list[f05.year.indexOf(y)];

/** Every plain string in the texts, by its path. */
function strings(o: unknown, path = ""): [string, string][] {
  if (typeof o === "string") return [[path, o]];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, x]) => strings(x, `${path}.${k}`));
  return [];
}

describe("texts", () => {
  const es = strings(T.es), en = new Map(strings(T.en));
  it("exist in both languages with the same numbers", () => {
    expect([...en.keys()]).toEqual(es.map(([k]) => k));
    for (const [k, s] of es) expect(tokensIn(en.get(k)!), k).toEqual(tokensIn(s));
    for (const [k, s] of es) expect(marksIn(en.get(k)!), k).toEqual(marksIn(s));
  });
  it("only use tokens that exist", () => {
    for (const lang of ["es", "en"] as const) for (const [, s] of strings(T[lang])) {
      expect(plain(fill(s, lang))).not.toMatch(/[{}[\]]/);
      for (const m of marksIn(s)) expect(PARTS).toContain(m);
    }
  });
});

describe("claims written in words", () => {
  it("opening: fewer than half the births of 1976; more women childless at 35", () => {
    expect(v("births_latest_vs_1976")).toBeLessThan(50);
    expect(v("childless_35_1973")).toBeGreaterThan(v("childless_35_1963"));
  });
  it("F03: one baby in ten now, three in a hundred in 1980", () => {
    expect(v("share_40plus_latest")).toBeGreaterThan(9); expect(v("share_40plus_latest")).toBeLessThan(11);
    expect(Math.round(v("share_40plus_1980"))).toBe(3);
  });
  it("F05: two children is the most common size in 1973", () => {
    const w = at(f05.women, 1973); expect(Math.max(...w)).toBe(w[2]);
  });
});

describe("figures match the texts", () => {
  it("F05: the pages drawn are the numbers in the headline", () => {
    for (const w of f05.women) expect(w.reduce((a, b) => a + b)).toBe(100);
    expect(at(f05.women, 1940)[3]).toBe(Math.round(v("three_plus_1940")));
    expect(at(f05.women, 1973)[3]).toBe(Math.round(v("three_plus_1973")));
    expect([at(f05.women, 1940)[0], at(f05.women, 1973)[0], at(f05.women, 1973)[2]]).toEqual([Math.round(v("childless_1940")), Math.round(v("childless_1973")), Math.round(v("two_1973"))]);
  });
  it("F05: the 2018 survey is always modelled, and the missing years stay missing", () => {
    f05.year.forEach((_, i) => expect(f05.kind[i]).toBe(f05.source[i] === "survey_2018" ? "modelled" : "observed"));
    expect(f05.pending.from).toBe(Math.max(...f05.year) + 1);
  });
  it("F03: the medians are the numbers in the headline", () => {
    const p = f03.percentiles.first.p50;
    expect(p[f03.year.indexOf(1980)]).toBe(v("median_age_first_1980"));
    expect(p[p.length - 1]!.toFixed(1)).toBe(v("median_age_first_latest").toFixed(1));
    for (const o of Object.values(f03.rate)) for (const r of o) expect(r).toHaveLength(f03.age.length);
  });
});

it("CSV keeps missing values empty and defuses formulas", () => {
  expect(csvText([["a", "b"], [null, 0], ["=1+1", 'x"y']])).toBe('﻿a,b\r\n,0\r\n\'=1+1,"x""y"\r\n');
});
