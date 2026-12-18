import { useEffect, useState } from "react";

/** Figure files written by the pipeline (exports/web/v1/figures). */
export type Kind = "observed" | "modelled";
export interface Source { group: string; citation: string; licence: string; files: number; retrieved: string; urls: string[] }
export interface Provenance { sources: Source[]; caveats: string[] }

/** Family sizes are always in this order: none, one, two, three or more. */
export type Sizes = [number, number, number, number];
/** The survey years in a source id such as "survey_2025" or "surveys_2018_2025". */
export const surveyYears = (source: string) => (source.match(/\d{4}/g) ?? []).map(Number);
export interface F05 {
  year: number[]; women: Sizes[]; share: Sizes[]; ccf: number[]; kind: Kind[]; source: string[];
  unadjusted: { year: number[]; share: Sizes[] };
  source_changes: number[]; provenance: Provenance;
}

export interface F01 {
  year: number[]; tfr: number[]; births: number[]; lower_quality_until: number;
  peers: { year: number; code: string[]; tfr: number[]; source: string[] };
  covid_dip_pct: number; provenance: Provenance;
}
/** Births in each year `from` against `to`: the part due to how many women there are, to their ages and to births at each age.
 *  over40: women 15-49 aged 40 or over, out of 100. */
export interface F02 {
  to: number; from: number[]; births_from: number[]; births_to: number; women: number[]; age_mix: number[]; rates: number[];
  over40_from: number[]; over40_to: number; provenance: Provenance;
}
export interface F04 { year: number[]; tfr: number[]; low: number[]; high: number[]; single: number[]; provenance: Provenance }
/** none[i][j]: children lost (or gained) to childlessness from year[i] to year[i + j + 1]. */
export interface F06 { year: number[]; ccf: number[]; childless: number[]; kind: Kind[]; none: number[][]; provenance: Provenance }
/** childless[i][j]: women out of 100 born in year[i] with no children at age first_age + j. */
export interface F07 { year: number[]; first_age: number; kind: Kind; childless: number[][]; provenance: Provenance }

/** Values by education level, in the order of `edu` (low, medium, high), for each group of birth years. */
interface ByEducation { edu: number[][]; all: number[]; scenario: number[]; mix: number; within: number }
export interface F08 { edu: string[]; from: number[]; to: number[]; kind: Kind[]; share: number[][]; women: number[][]; none: ByEducation; ccf: ByEducation; provenance: Provenance }
export const REGIONS = ["abroad", "africa", "south_america", "central_america", "north_america", "asia", "europe"] as const;
export type Origin = (typeof REGIONS)[number];
export interface F09 {
  births: { year: number[]; total: number[]; foreign: number[]; abroad: (number | null)[]; foreign_births: number[]; abroad_births: (number | null)[] };
  year: number[]; all: number[]; spain: number[]; contribution: number[]; tfr: Record<Origin, number[]>;
  countries: { before: [number, number]; latest: [number, number]; iso: string[]; births: number[]; from: (number | null)[]; to: number[]; spain: [number, number] };
  provenance: Provenance;
}
/** Code 0 is the whole of Spain; the rest are INE's region codes. Each measure is [code][year]. */
export interface F12 { year: number[]; code: number[]; tfr: number[][]; mab: number[][]; abroad: (number | null)[][]; provenance: Provenance }

/** Children wanted or had in each survey: family sizes (none to three or more, out of 100) and the average. */
export interface Family { sizes: Sizes[]; mean: number[] }
/** Women aged 40-49 in each survey. `margin`: the smallest and largest change, in points, that can be down to the samples. */
export interface F10 {
  year: number[]; kind: Kind[]; wanted: Family; have: Family; gap: number[]; margin: [number, number];
  reasons: { id: string[]; before: number[]; latest: number[] }; provenance: Provenance;
}
/** children[i][j]: children per woman so far, at age first_age + j, for women born in year[i]. */
export interface Born { year: number[]; first_age: number; children: number[][]; provenance: Provenance }

export const ORDERS = ["first", "second", "third_plus", "all"] as const;
export type Order = (typeof ORDERS)[number];
export interface F03 {
  year: number[]; age: number[]; rate: Record<Order, number[][]>;
  percentiles: Record<Order, Record<"p10" | "p25" | "p50" | "p75" | "p90", (number | null)[]>>;
  under20: (number | null)[]; over40: (number | null)[]; provenance: Provenance;
}

const cache = new Map<string, Promise<unknown>>();
function load<T>(name: string): Promise<T> {
  if (!cache.has(name)) {
    const p = fetch(`${import.meta.env.BASE_URL}data/v1/figures/${name}.json`).then((r) => {
      if (!r.ok) throw new Error(`${name}: ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(name)); // a later try can fetch it again
    cache.set(name, p);
  }
  return cache.get(name) as Promise<T>;
}

export interface Loaded<T> { data?: T; failed?: boolean }
export function useFigure<T>(name: string): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({});
  useEffect(() => {
    let alive = true;
    load<T>(name).then((data) => alive && setState({ data }), () => alive && setState({ failed: true }));
    return () => { alive = false; };
  }, [name]);
  return state;
}
