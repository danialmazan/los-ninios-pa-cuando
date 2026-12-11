/** Checks the texts against the pipeline's exports, so a data update can't leave a stale claim behind. */
import f01json from "@exports/figures/f01.json";
import f02json from "@exports/figures/f02.json";
import f03json from "@exports/figures/f03.json";
import f04json from "@exports/figures/f04.json";
import f05json from "@exports/figures/f05.json";
import f06json from "@exports/figures/f06.json";
import f07json from "@exports/figures/f07.json";
import { describe, expect, it } from "vitest";
import type { F01, F02, F03, F04, F05, F06, F07 } from "./data";
import { T } from "./i18n";
import { csvText } from "./lib/share";
import { fill, marksIn, PARTS, plain, TOKENS, tokensIn } from "./lib/tokens";

const f03 = f03json as unknown as F03, f05 = f05json as unknown as F05;
const f01 = f01json as unknown as F01, f02 = f02json as unknown as F02, f04 = f04json as unknown as F04, f06 = f06json as unknown as F06, f07 = f07json as unknown as F07;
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
  it("F01: below 1.5 every year since 1987, and only South Korea is lower", () => {
    const since = v("tfr_below_1_5_since");
    f01.year.forEach((y, i) => { if (y >= since - 1) expect(f01.tfr[i] < 1.5, String(y)).toBe(y >= since); });
    const { code, tfr } = f01.peers, spain = tfr[code.indexOf("ES")];
    expect(code.filter((_, i) => tfr[i] < spain)).toEqual(["KR"]);
    expect(f01.peers.year).toBe(v("tfr_min_year"));
    for (const l of ["es", "en"] as const) expect(Object.keys(T[l].f01.countries).sort()).toEqual([...code].sort());
  });
  it("F02: half the fall since 2008 is how many women there are and their ages", () => {
    const s = f02.pairs.find((p) => p.from === 2008)!, part = (s.women + s.age_mix) / s.change;
    expect(part).toBeGreaterThan(0.45); expect(part).toBeLessThan(0.55);
    for (const p of f02.pairs) { expect(Math.abs(p.women + p.age_mix + p.rates - p.change)).toBeLessThan(3); expect(p.age_mix).toBeLessThan(0); expect(p.rates).toBeLessThan(0); }
  });
  it("F04: below 1.3 without the delay, which took most in 1991 and little since 2022", () => {
    expect(v("adjusted_max_2022_latest")).toBeLessThan(1.3);
    const gap = f04.year.map((_, i) => f04.high[i] - f04.tfr[i]), most = Math.max(...gap);
    expect(f04.year[gap.indexOf(most)]).toBe(1991);
    f04.year.forEach((y, i) => { if (y >= 2022) expect(gap[i], String(y)).toBeLessThan(most / 3); });
  });
  it("F06: four-fifths smaller families, one-fifth no children; childlessness counts from 1950", () => {
    expect(v("fewer_share_1940_1973")).toBeGreaterThan(77); expect(v("fewer_share_1940_1973")).toBeLessThan(83);
    const i = f06.year.indexOf(1940), none = (y: number) => f06.none[i][y - 1941], change = (y: number) => f06.ccf[f06.year.indexOf(y)] - f06.ccf[i];
    expect((-change(1973)).toFixed(2)).toBe(v("ccf_drop_1940_1973").toFixed(2));
    expect(Math.round((100 * none(1973)) / change(1973))).toBe(Math.round(v("none_share_1940_1973")));
    for (let y = 1950; y <= 1973; y++) expect(none(y), String(y)).toBeLessThan(-0.02);
  });
  it("F07: nearly four in ten at 35, two in ten at 44", () => {
    const at = (born: number, age: number) => f07.childless[f07.year.indexOf(born)][age - f07.first_age];
    expect(at(1973, 35)).toBeGreaterThan(35); expect(at(1973, 35)).toBeLessThan(40);
    expect(at(1973, 44)).toBeGreaterThan(18); expect(at(1973, 44)).toBeLessThan(23);
    expect(Math.round(at(1963, 35))).toBe(Math.round(v("childless_35_1963")));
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
