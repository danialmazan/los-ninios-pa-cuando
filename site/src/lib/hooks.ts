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

/** A small list opened by a button. Escape closes it and gives the button the focus back; a click outside or moving the focus out closes it too. */
export function usePopup<B extends HTMLElement>() {
  const [open, setOpen] = useState(false);
  const box = useRef<B>(null), button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    addEventListener("pointerdown", outside); addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", outside); removeEventListener("keydown", key); };
  }, [open]);
  const onBlur = (e: React.FocusEvent) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); };
  return { open, toggle: () => setOpen(!open), close: () => setOpen(false), box, button, onBlur };
}

/** Scrolls just enough to have all the parts on screen at once, under the fixed header. Where they don't all fit,
 *  the first one stays at the top and the last one comes as close as it can. */
export function showTogether(parts: Element[], still: boolean) {
  const rects = parts.map((e) => e.getBoundingClientRect()), gap = 10, bar = (document.querySelector<HTMLElement>(".topbar")?.offsetHeight ?? 0) + gap;
  const top = Math.min(...rects.map((r) => r.top)), bottom = Math.max(...rects.map((r) => r.bottom));
  if (top >= bar - gap && bottom <= innerHeight) return;
  const by = bottom - top <= innerHeight - bar - gap ? top - bar : Math.min(bottom - innerHeight + gap, rects[0].top - bar);
  scrollBy({ top: by, behavior: still ? "auto" : "smooth" });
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
