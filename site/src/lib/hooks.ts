import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function useMedia(query: string): boolean {
  const [m, setM] = useState(() => typeof matchMedia !== "undefined" && matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const f = () => setM(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [query]);
  return m;
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

/** Width of an element, measured before the first paint and then with a ResizeObserver. */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => { const el = ref.current; if (el) setW(Math.round(el.getBoundingClientRect().width)); }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Steps through the years from `from` to `to`. With reduced motion, the steps are slower. */
export function usePlayback(from: number, to: number, year: number, setYear: (y: number) => void, stepMs: number) {
  const [playing, setPlaying] = useState(false);
  const slow = useReducedMotion() ? 4 : 1;
  useEffect(() => {
    if (!playing) return;
    if (year >= to) { setPlaying(false); return; }
    const t = setTimeout(() => setYear(year + 1), stepMs * slow);
    return () => clearTimeout(t);
  }, [playing, year, to, setYear, stepMs, slow]);
  const toggle = () => {
    if (!playing && year >= to) setYear(from);
    setPlaying(!playing);
  };
  return { playing, toggle, stop: () => setPlaying(false) };
}
