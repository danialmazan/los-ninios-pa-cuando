/** Checks the texts against the pipeline's exports, so a data update can't leave a stale claim behind. */
import f01json from "@exports/figures/f01.json";
import f02json from "@exports/figures/f02.json";
import f03json from "@exports/figures/f03.json";
import f04json from "@exports/figures/f04.json";
import f05json from "@exports/figures/f05.json";
import f06json from "@exports/figures/f06.json";
import f07json from "@exports/figures/f07.json";
import f08json from "@exports/figures/f08.json";
import f09json from "@exports/figures/f09.json";
import f10json from "@exports/figures/f10.json";
import f12json from "@exports/figures/f12.json";
import bornjson from "@exports/figures/born.json";
import methods from "@exports/meta/methods.json";
import { countryName } from "./components/BornAbroad";
import { methodNumbers } from "./components/Methodology";
import { groupsOf, stack } from "./components/Wanted";
import { compareWith, facts } from "./components/YourYear";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Born, F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F12 } from "./data";
import { T } from "./i18n";
import { csvText } from "./lib/share";
import { fill, marksIn, PARTS, plain, TOKENS, tokensIn } from "./lib/tokens";
import { BIRTH_MAX, BIRTH_MIN } from "./lib/url";
import { METHODS } from "./methods";

const f03 = f03json as unknown as F03, f05 = f05json as unknown as F05;
const f01 = f01json as unknown as F01, f02 = f02json as unknown as F02, f04 = f04json as unknown as F04, f06 = f06json as unknown as F06, f07 = f07json as unknown as F07, f08 = f08json as unknown as F08, f09 = f09json as unknown as F09, f10 = f10json as unknown as F10, f12 = f12json as unknown as F12, born = bornjson as unknown as Born;
const v = (id: string) => TOKENS[id].value;
const at = <X>(list: X[], y: number) => list[f05.year.indexOf(y)];

/** Every plain string in the texts, by its path. */
function strings(o: unknown, path = ""): [string, string][] {
  if (typeof o === "string") return [[path, o]];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, x]) => strings(x, `${path}.${k}`));
  return [];
}

describe("texts", () => {
  // The methodology page has its own file of texts.
  const all = { es: { ...T.es, methods: { ...METHODS.es, page: METHODS.es.sections(methodNumbers("es")) } }, en: { ...T.en, methods: { ...METHODS.en, page: METHODS.en.sections(methodNumbers("en")) } } };
  const es = strings(all.es), en = new Map(strings(all.en));
  it("exist in both languages with the same numbers", () => {
    expect([...en.keys()]).toEqual(es.map(([k]) => k));
    for (const [k, s] of es) expect(tokensIn(en.get(k)!), k).toEqual(tokensIn(s));
    for (const [k, s] of es) expect(marksIn(en.get(k)!), k).toEqual(marksIn(s));
  });
  it("only use tokens that exist", () => {
    for (const lang of ["es", "en"] as const) for (const [, s] of strings(all[lang])) {
      expect(plain(fill(s, lang))).not.toMatch(/[{}[\]]/);
      for (const m of marksIn(s)) expect(PARTS).toContain(m);
    }
  });
});

describe("claims written in words", () => {
  it("opening: fewer births than in 1980, large families nearly gone, and more women childless at 35", () => {
    expect(v("births_drop_1980_pct")).toBeGreaterThan(40); expect(v("three_plus_1973")).toBeLessThan(10);
    expect(v("childless_35_last")).toBeGreaterThan(v("childless_35_first"));
  });
  it("F01: below 2.1 every year since 1981, and the lowest figure is half the 1980 one", () => {
    const low = v("replacement"), since = v("below_replacement_since");
    expect(low).toBe(2.1); expect(v("replacement_last_year")).toBe(since - 1);
    f01.year.forEach((y, i) => { if (y >= since - 1) expect(f01.tfr[i] < low, String(y)).toBe(y >= since); });
    expect(v("tfr_min_value") / f01.tfr[f01.year.indexOf(1980)]).toBeCloseTo(.5, 2);
    const { code } = f01.peers;
    expect(f01.peers.year).toBe(v("tfr_min_year"));
    for (const l of ["es", "en"] as const) expect(Object.keys(T[l].f01.countries).sort()).toEqual([...code].sort());
  });
  it("F02: since 1980, more women and far fewer births each; since 2008, half the fall is how many women there are and their ages", () => {
    const of = (y: number) => { const i = f02.from.indexOf(y); return { women: f02.women[i], ages: f02.age_mix[i], rates: f02.rates[i], change: f02.births_to - f02.births_from[i] }; };
    const then = of(1980), peak = of(2008), part = (peak.women + peak.ages) / peak.change;
    expect(then.women).toBeGreaterThan(0); expect(then.rates).toBeLessThan(2 * then.ages); expect(then.rates).toBeLessThan(then.change);
    expect(Math.round(-then.change / 1000)).toBe(v("births_drop_1980") / 1000);
    expect(peak.women).toBeLessThan(0); expect(part).toBeGreaterThan(0.45); expect(part).toBeLessThan(0.55);
    const births = f02.from.map((y, i) => [f02.births_from[i], y]).filter(([, y]) => y >= 1990).sort((a, b) => b[0] - a[0]);
    expect(births[0][1]).toBe(2008); // "the last peak"
    f02.from.forEach((y) => { const p = of(y); expect(Math.abs(p.women + p.ages + p.rates - p.change), String(y)).toBeLessThan(3); });
  });
  it("F04: the delay took most in 1991 and little since 2022", () => {
    const gap = f04.year.map((_, i) => f04.high[i] - f04.tfr[i]), most = Math.max(...gap);
    expect(f04.year[gap.indexOf(most)]).toBe(v("later_max_year")); expect(most).toBeCloseTo(v("later_max"), 2);
    f04.year.forEach((y, i) => { if (y >= 2022) expect(gap[i], String(y)).toBeLessThan(most / 3); });
  });
  it("F06: most of the fall is mothers having fewer children, and the rest more women with none", () => {
    expect(v("fewer_share_1940_1980")).toBeGreaterThan(50); expect(v("fewer_share_1940_1980") + v("none_share_1940_1980")).toBeCloseTo(100, 1);
    const i = f06.year.indexOf(1940), none = (y: number) => f06.none[i][y - 1941], change = (y: number) => f06.ccf[f06.year.indexOf(y)] - f06.ccf[i];
    const perMother = (y: number) => { const k = f06.year.indexOf(y); return f06.ccf[k] / (1 - f06.childless[k]); };
    expect((-change(1980)).toFixed(2)).toBe(v("ccf_drop_1940_1980").toFixed(2));
    expect(Math.round((100 * none(1980)) / change(1980))).toBe(Math.round(v("none_share_1940_1980")));
    for (const y of [1940, 1980]) { expect(perMother(y)).toBeCloseTo(v(`mothers_ccf_${y}`), 2); expect(100 * f06.childless[f06.year.indexOf(y)]).toBeCloseTo(v(`childless_${y}`), 0); }
    for (let y = 1950; y <= Math.max(...f06.year); y++) expect(none(y), String(y)).toBeLessThan(-0.02);
  });
  it("F07: 1960 and 1990 are the first and last birth years with data at 35, and about half of the youngest had no children", () => {
    const at = (born: number, age: number) => f07.childless[f07.year.indexOf(born)][age - f07.first_age] as number | undefined;
    const reached = f07.year.filter((y) => at(y, 35) !== undefined);
    expect([reached[0], reached[reached.length - 1]]).toEqual([v("born_35_first"), v("born_35_last")]);
    expect(at(v("born_35_first"), 35)).toBeCloseTo(v("childless_35_first"), 1); expect(at(v("born_35_last"), 35)).toBeCloseTo(v("childless_35_last"), 1);
    expect(at(1980, 35)).toBeCloseTo(v("childless_35_1980"), 1); expect(at(1980, 45)).toBeCloseTo(v("childless_45_1980"), 1);
    expect(f07.kind).toBe("modelled");
    // "within that survey's margin": 95%, from the women born in 1980 in the 2025 survey.
    expect(Math.abs(v("childless_45_1980") - v("childless_1980"))).toBeLessThan(1.96 * Math.sqrt((.22 * .78) / 315) * 100);
    for (const row of f07.childless) row.forEach((x, i) => { if (i) expect(x).toBeLessThanOrEqual(row[i - 1]); });
  });
  it("F08: one in four with higher education at both ends, basic education closer than ever, and almost half the rise from the mix", () => {
    const { edu, all, scenario, mix, within } = f08.none, last = edu.length - 1;
    for (const i of [0, last]) { expect(edu[i][2]).toBeGreaterThan(23.5); expect(edu[i][2]).toBeLessThan(26.5); }
    expect(edu[0][0]).toBeCloseTo(v("childless_low_edu_1941_1945"), 1); expect(edu[last][0]).toBeCloseTo(v("childless_low_edu_1974_1980"), 1); expect(edu[last][2]).toBeCloseTo(v("childless_high_edu_1974_1980"), 1); expect(edu[last][0] - edu[0][0]).toBeGreaterThan(4);
    for (const row of edu) expect(row[2]).toBeGreaterThan(Math.max(row[0], row[1])); // always more without children
    const gap = edu.map((row) => row[2] - row[0]); expect(Math.min(...gap)).toBe(gap[last]); expect(Math.min(...edu.map((row) => -row[0]))).toBe(-edu[last][0]);
    expect(mix / (mix + within)).toBeGreaterThan(.4); expect(mix / (mix + within)).toBeLessThan(.5); // "casi la mitad"
    expect(Math.round(mix)).toBe(Math.round(v("childless_rise_edu_mix"))); expect(Math.round(mix + within)).toBe(Math.round(v("childless_rise_total"))); expect(Math.abs(all[last] - all[0] - mix - within)).toBeLessThan(0.1);
    expect(scenario[last]).toBeCloseTo(v("edu_scenario_childless"), 1); expect(all[last]).toBeCloseTo(v("edu_scenario_childless_actual"), 1);
    expect(f08.share[0][2]).toBeCloseTo(v("high_edu_1941_1945"), 1); expect(f08.share[last][2]).toBeCloseTo(v("high_edu_1974_1980"), 1); expect([f08.from[last], f08.to[last]]).toEqual([1974, 1980]);
    expect(f08.kind.map((k) => k === "modelled")).toEqual([false, false, false, false, false, true, true]);
  });
  it("F09: one baby in three, 0.01 children, and a fall in nearly every country of origin", () => {
    const share = f09.births.abroad[f09.births.abroad.length - 1]!, end = f09.year.length - 1;
    expect(share).toBeGreaterThan(31); expect(share).toBeLessThan(36); expect(share).toBeCloseTo(v("born_abroad_share_latest"), 0);
    expect(f09.contribution[end].toFixed(2)).toBe("0.01"); expect(f09.all[end] - f09.spain[end]).toBeCloseTo(f09.contribution[end], 3);
    const both = f09.countries.iso.filter((_, i) => f09.countries.from[i] != null), rose = both.filter((iso) => { const i = f09.countries.iso.indexOf(iso); return f09.countries.to[i] >= f09.countries.from[i]!; });
    expect(f09.countries.spain[1]).toBeCloseTo((f09.spain[end] + f09.spain[end - 1] + f09.spain[end - 2]) / 3, 1);
    expect(both.length).toBeGreaterThan(30); expect(rose.length).toBeLessThanOrEqual(2);
    for (const l of ["es", "en"]) for (const iso of f09.countries.iso) expect(countryName(iso, l).length, iso).toBeGreaterThan(3);
  });
  it("F09: births add up, and the years before 2007 have no birthplace", () => {
    const b = f09.births;
    b.year.forEach((y, i) => {
      expect(b.abroad[i] == null, String(y)).toBe(y < 2007);
      expect((100 * b.foreign_births[i]!) / b.total[i]).toBeCloseTo(b.foreign[i]!, 0);
      if (b.abroad[i] != null) expect((100 * b.abroad_births[i]!) / b.total[i]).toBeCloseTo(b.abroad[i]!, 0);
    });
  });
  it("F10: women aged 40-49 want fewer than in 1999 and have fewer still; health and work are the top reasons", () => {
    const { wanted, have, gap, year, kind } = f10;
    expect([wanted.mean[0], wanted.mean[2], have.mean[0], have.mean[2], gap[0], gap[2]].map((x) => x.toFixed(2))).toEqual(["wanted40_1999", "wanted40_latest", "have40_1999", "have40_latest", "gap40_1999", "gap40_latest"].map((id) => v(id).toFixed(2)));
    expect(have.mean[0] - have.mean[2]).toBeGreaterThan(wanted.mean[0] - wanted.mean[2]); expect(wanted.mean[2]).toBeLessThan(wanted.mean[0]);
    year.forEach((y, i) => {
      expect(wanted.mean[i] - have.mean[i], String(y)).toBeCloseTo(gap[i], 3); expect(gap[i]).toBeGreaterThan(0);
      for (const f of [wanted, have]) expect(f.sizes[i].reduce((a, b) => a + b), String(y)).toBeCloseTo(100, 1);
    });
    expect(kind).toEqual(["modelled", "modelled", "modelled"]);
    expect(f10.margin.map(Math.round)).toEqual([2, 3]); // "2 o 3 puntos"
  });
  it("F10: what women had in 1999 is what the hundred women show for the same birth years", () => {
    const born = f05.year.map((y, i) => [y, i]).filter(([y]) => y >= 1950 && y <= 1959).map(([, i]) => f05.share[i]);
    for (const k of [0, 1, 2, 3]) expect(Math.abs(f10.have.sizes[0][k] - born.reduce((a, s) => a + s[k], 0) / born.length), `size ${k}`).toBeLessThan(2); // the survey has fewer of the oldest
  });
  it("F10: the changes add up, with gains above zero and losses below", () => {
    const steps = groupsOf(f10, "cambios", (a, b) => `${a}-${b}`);
    expect(steps.map((g) => g.name)).toEqual(["1999-2018", "2018-2025"]);
    for (const g of steps) for (const [j, s] of g.sides.entries()) {
      expect(s.sizes.reduce((a, b) => a + b)).toBeCloseTo(0, 1);
      for (const b of stack(s.sizes)) { expect(Math.sign(b.to - b.from)).toBe(Math.sign(b.v)); expect(b.from * b.v).toBeGreaterThanOrEqual(0); }
      const f = j ? f10.have : f10.wanted, i = steps.indexOf(g);
      expect(s.mean).toBeCloseTo(f.mean[i + 1] - f.mean[i], 4);
    }
  });
  it("F10: the reasons given most", () => {
    const top = [...f10.reasons.id].sort((a, b) => f10.reasons.latest[f10.reasons.id.indexOf(b)] - f10.reasons.latest[f10.reasons.id.indexOf(a)]).slice(0, 2);
    expect(top.sort()).toEqual(["health", "worklife"]);
    for (const l of ["es", "en"] as const) expect(Object.keys(T[l].f10.reasons).sort()).toEqual([...f10.reasons.id].sort());
  });
  it("F12: no region reaches 1.4, four are below 1, and the named ones are right", () => {
    const i = f12.year.length - 1, now = f12.code.slice(1).map((c) => ({ c, tfr: f12.tfr[c][i], abroad: f12.abroad[c][i]! }));
    expect(Math.max(...now.map((r) => r.tfr))).toBeLessThan(1.4); expect(now.filter((r) => r.tfr < 1)).toHaveLength(4);
    const name = (c: number) => T.es.f12.names[c], by = (k: "tfr" | "abroad") => [...now].sort((a, b) => b[k] - a[k]).map((r) => name(r.c));
    expect([by("tfr")[0], by("tfr").pop(), by("abroad")[0], by("abroad").pop()]).toEqual(["Murcia", "Canarias", "Cataluña", "Extremadura"]);
    for (const l of ["es", "en"] as const) { expect(T[l].f12.names).toHaveLength(20); expect(T[l].f12.abbr).toHaveLength(20); }
    expect(f12.abroad[11][i]!.toFixed(0)).toBe("13");
  });
  it("F03: one baby in ten now, three in a hundred in 1980", () => {
    expect(v("share_40plus_latest")).toBeGreaterThan(9); expect(v("share_40plus_latest")).toBeLessThan(11);
    expect(Math.round(v("share_40plus_1980"))).toBe(3);
  });
  it("F05: two children is the most common size in 1980", () => {
    const w = at(f05.women, 1980); expect(Math.max(...w)).toBe(w[2]);
  });
});

describe("figures match the texts", () => {
  it("F05: the pages drawn are the numbers in the headline", () => {
    for (const w of f05.women) expect(w.reduce((a, b) => a + b)).toBe(100);
    expect(at(f05.women, 1940)[3]).toBe(Math.round(v("three_plus_1940")));
    expect(at(f05.women, 1980)[3]).toBe(Math.round(v("three_plus_1980")));
    expect([at(f05.women, 1940)[0], at(f05.women, 1980)[0], at(f05.women, 1980)[2]]).toEqual([Math.round(v("childless_1940")), Math.round(v("childless_1980")), Math.round(v("two_1980"))]);
  });
  it("F05: the surveys are always modelled, and every year from 1907 to 1980 has data", () => {
    f05.year.forEach((_, i) => expect(f05.kind[i]).toBe(f05.source[i].startsWith("survey") ? "modelled" : "observed"));
    expect([f05.year[0], f05.year[f05.year.length - 1], f05.year.length]).toEqual([1907, 1980, 74]);
  });
  it("F03: the medians are the numbers in the headline", () => {
    const p = f03.percentiles.first.p50;
    expect(p[f03.year.indexOf(1980)]).toBe(v("median_age_first_1980"));
    expect(p[p.length - 1]!.toFixed(1)).toBe(v("median_age_first_latest").toFixed(1));
    for (const o of Object.values(f03.rate)) for (const r of o) expect(r).toHaveLength(f03.age.length);
  });
});

describe("the card", () => {
  const files = { f01, f03, f05, f07, born }, of = (y: number, age?: number) => facts(files, y, age);
  it("family sizes while their childbearing years are over, and with or without children before that", () => {
    for (let y = BIRTH_MIN; y <= BIRTH_MAX; y++) {
      const m = of(y), then = of(compareWith(y, f05), m.age ?? undefined);
      expect(m.sizes != null, String(y)).toBe(y <= 1980); expect(m.age != null, String(y)).toBe(y >= 1981 && y <= 2005);
      if (y <= 2005) { // compared at the same age, or both at the end
        expect(then.age, String(y)).toBe(m.age);
        for (const f of [m, then]) { expect(f.none, String(y)).toBeGreaterThan(0); expect(f.children!, String(y)).toBeGreaterThan(0); }
      } else expect([m.none, m.children]).toEqual([null, null]);
      expect(m.tfr == null, String(y)).toBe(y < 1922); expect(m.median == null, String(y)).toBe(y < 1975);
    }
  });
  it("uses the latest age each birth year has reached", () => {
    expect([1981, 1985, 1990, 2000, 2005].map((y) => of(y).age)).toEqual([44, 40, 35, 25, 20]);
    expect(of(1990).none).toBe(Math.round(v("childless_35_last"))); expect(of(1960, 35).none).toBe(Math.round(v("childless_35_first")));
    expect([of(1990).modelled, of(1970).modelled, of(1940).modelled]).toEqual([true, true, false]);
  });
  it("children so far only go up with age, and are at least one for each mother", () => {
    born.year.forEach((y, i) => born.children[i].forEach((c, j) => {
      if (j) expect(c, `${y}`).toBeGreaterThanOrEqual(born.children[i][j - 1]);
      const none = f07.childless[f07.year.indexOf(y)]?.[born.first_age + j - f07.first_age];
      if (none !== undefined) expect(c, `${y} at ${born.first_age + j}`).toBeGreaterThan(.97 * (1 - none / 100));
    }));
  });
});

describe("methodology", () => {
  it("names every source used by a figure", () => {
    const used = methods.sources.map((s) => s.group).filter((g) => g !== "hfd_stff").sort(); // the monthly file is part of the same database
    for (const l of ["es", "en"] as const) expect(Object.keys(METHODS[l].files.names).sort()).toEqual(used);
    for (const s of methods.sources) expect(s.licence).toMatch(s.group.startsWith("hfd") ? /CC BY 4\.0/ : /reuse with attribution/);
  });
  it("has the same sections in both languages, with the years in the data", () => {
    const [es, en] = (["es", "en"] as const).map((l) => METHODS[l].sections(methodNumbers(l)));
    expect(en.map((s) => [s.id, s.blocks.length])).toEqual(es.map((s) => [s.id, s.blocks.length]));
    expect(f04.single).toEqual([1976, 2024, 2025]); expect(f01.year[0]).toBe(1922); expect(f01.lower_quality_until).toBe(1974);
    expect(f05.source_changes).toEqual([1946, 1967, 1970, 1974]); expect(f09.births.year[f09.births.abroad.findIndex((x) => x != null)]).toBe(2007);
    expect(Math.min(...f09.countries.births)).toBeGreaterThanOrEqual(1000);
  });
  it("the adjustment improves the test against the census, and the checks are as close as the text says", () => {
    const { census, survey, adjusted } = methods.backtest, off = (row: number[], i: number) => Math.abs(row[i] - census[i]);
    expect(off(adjusted, 0)).toBeLessThan(off(survey, 0)); expect(adjusted[3]).toBeGreaterThan(census[3]);
    expect(methods.checks.children_per_woman.max_diff).toBeLessThan(.01); expect(methods.checks.births.max_diff).toBe(0);
  });
});

it("CSV keeps missing values empty and defuses formulas", () => {
  expect(csvText([["a", "b"], [null, 0], ["=1+1", 'x"y']])).toBe('﻿a,b\r\n,0\r\n\'=1+1,"x""y"\r\n');
});

describe("sharing", () => {
  const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url));
  const meta = (html: string, key: string) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)">`))?.[1];
  const pages = { "index.html": "es", "metodologia/index.html": "es", "en/index.html": "en", "en/methodology/index.html": "en" } as const;

  it.each(Object.entries(pages))("%s points to its language's image, and the description says what it shows", (page, lang) => {
    const html = read(page).toString(), image = `https://danielalmazan.com/los-ninios-pa-cuando/social-${lang}.png`;
    expect(meta(html, "og:image")).toBe(image);
    expect(meta(html, "twitter:image")).toBe(image);
    expect(meta(html, "twitter:card")).toBe("summary_large_image");
    const alt = meta(html, "og:image:alt")!;
    expect(meta(html, "twitter:image:alt")).toBe(alt);
    for (const n of [TOKENS.tfr_latest[lang], String(f03.year[0]), String(f03.year[f03.year.length - 1]), TOKENS.latest_year[lang]]) expect(alt).toContain(n);
  });

  it.each(["es", "en"])("the %s image is 1200×630", (lang) => {
    const png = read(`public/social-${lang}.png`);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  it("the images were drawn from the current data (if not, run npm run social)", () => {
    expect(JSON.parse(read("../exports/catalogue/made-from.json").toString())).toEqual({
      tfr_latest: v("tfr_latest"), latest_year: v("latest_year"), seal_years: [f03.year[0], f03.year[f03.year.length - 1]],
    });
  });
});
