import { useCallback, useEffect, useRef, useState } from "react";

/** Shareable state in the URL (?key=value). It uses replaceState, so it doesn't fill the history;
 *  a "querychange" event tells anything that depends on location.search (such as the language links). */
export const QUERY_EVENT = "querychange";

export const readParam = (search: string, key: string): string | null => new URLSearchParams(search).get(key);

export function writeParam(search: string, key: string, value: string | null): string {
  const p = new URLSearchParams(search);
  if (value === null || value === "") p.delete(key);
  else p.set(key, value);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function setParam(key: string, value: string | null): void {
  const search = writeParam(location.search, key, value);
  if (search === location.search) return;
  try { history.replaceState(history.state, "", `${location.pathname}${search}${location.hash}`); } catch { return; /* too many updates, or no history */ }
  dispatchEvent(new Event(QUERY_EVENT));
}

function useQuery(sync: () => void) {
  useEffect(() => {
    addEventListener(QUERY_EVENT, sync);
    addEventListener("popstate", sync);
    return () => { removeEventListener(QUERY_EVENT, sync); removeEventListener("popstate", sync); };
  }, [sync]);
}

/** useState synced with a URL parameter. `parse` checks the value read; the default isn't written. */
export function useParam<T extends string>(key: string, fallback: T, parse: (v: string) => T | null) {
  const read = useCallback(() => {
    const raw = readParam(location.search, key);
    return (raw !== null && parse(raw)) || fallback;
  }, [key, fallback, parse]);
  const [value, setValue] = useState<T>(read);
  useQuery(useCallback(() => setValue(read()), [read]));
  const set = useCallback((v: T) => { setValue(v); setParam(key, v === fallback ? null : v); }, [key, fallback]);
  return [value, set] as const;
}

const yearIn = (raw: string | null, from: number, to: number) => (raw && /^\d{1,4}$/.test(raw) && +raw >= from && +raw <= to ? +raw : null);

/** A year that can change many times a second while playing or dragging. The URL is only written
 *  once it settles: Safari blocks pages that call replaceState more than 100 times in 30 seconds. */
export function useYearParam(key: string, fallback: number, from: number, to: number) {
  const [year, setYear] = useState(() => yearIn(readParam(location.search, key), from, to) ?? fallback);
  const timer = useRef(0);
  const set = useCallback((y: number) => {
    setYear(y);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setParam(key, y === fallback ? null : String(y)), 350);
  }, [key, fallback]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [year, set] as const;
}

/** The same for an age. */
export const useNumberParam = useYearParam;

/** The reader's birth year, shared by every birth-year figure. */
export const BIRTH_MIN = 1907, BIRTH_MAX = 2010;
export function useReader() {
  const read = () => yearIn(readParam(location.search, "y"), BIRTH_MIN, BIRTH_MAX);
  const [year, setYear] = useState(read);
  useQuery(useCallback(() => setYear(read()), []));
  const set = useCallback((raw: string) => setParam("y", yearIn(raw, BIRTH_MIN, BIRTH_MAX) ? raw : null), []);
  return [year, set] as const;
}

/** Re-renders when the URL changes (for links that keep it). */
export function useLocationTick(): void {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((x) => x + 1);
    addEventListener(QUERY_EVENT, f);
    addEventListener("hashchange", f);
    return () => { removeEventListener(QUERY_EVENT, f); removeEventListener("hashchange", f); };
  }, []);
}
