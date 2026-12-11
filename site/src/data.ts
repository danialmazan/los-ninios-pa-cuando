import { useEffect, useState } from "react";

/** Figure files written by the pipeline (exports/web/v1/figures). */
export type Kind = "observed" | "modelled";
export interface Source { group: string; citation: string; licence: string; files: number; retrieved: string; urls: string[] }
export interface Provenance { sources: Source[]; caveats: string[] }

/** Family sizes are always in this order: none, one, two, three or more. */
export type Sizes = [number, number, number, number];
export interface F05 {
  year: number[]; women: Sizes[]; share: Sizes[]; ccf: number[]; kind: Kind[]; source: string[];
  unadjusted: { year: number[]; share: Sizes[] };
  source_changes: number[]; pending: { from: number; to: number }; provenance: Provenance;
}

export interface F01 {
  year: number[]; tfr: number[]; births: number[]; lower_quality_until: number;
  peers: { year: number; code: string[]; tfr: number[]; source: string[] };
  covid_dip_pct: number; provenance: Provenance;
}
export interface Split { from: number; to: number; births_from: number; births_to: number; change: number; women: number; age_mix: number; rates: number }
export interface F02 { pairs: Split[]; provenance: Provenance }
export interface F04 { year: number[]; tfr: number[]; low: number[]; high: number[]; single: number[]; provenance: Provenance }
/** none[i][j]: children lost (or gained) to childlessness from year[i] to year[i + j + 1]. */
export interface F06 { year: number[]; ccf: number[]; kind: Kind[]; none: number[][]; provenance: Provenance }
/** childless[i][j]: women out of 100 born in year[i] with no children at age first_age + j. */
export interface F07 { year: number[]; first_age: number; kind: Kind[]; childless: number[][]; women: number[]; provenance: Provenance }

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
