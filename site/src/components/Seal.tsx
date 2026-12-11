import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useFigure, type F01, type F03 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { useReducedMotion } from "../lib/hooks";
import { TOKENS } from "../lib/tokens";

const COPIES = 8, RADIUS = 122, SCALE = 0.62;
const STEP = 80, HOLD = 1400; // ms per year, and on the last one before starting again

/** One closed curve per year: its births at each age, repeated around a circle and turned slightly from year to year. */
export const sealStrokes = (data: F03) => data.rate.all.map((rate, i) => {
  const n = rate.length, pts: string[] = [];
  for (let c = 0; c < COPIES; c++) for (let j = 0; j < n; j++) {
    const a = ((c + j / n) / COPIES) * 2 * Math.PI + i * 0.0155, r = RADIUS + SCALE * rate[j];
    pts.push(`${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
});

/** The opening seal. Each stroke is one year's age curve, repeated around a circle and turned
 *  slightly from year to year, as in the engraved patterns of official documents.
 *  Hovering (or tapping) lights the years up one by one, with their children per woman. */
export const Seal = memo(function Seal({ data }: { data?: F03 }) {
  const t = useT(), lang = useLang(), reduced = useReducedMotion();
  const { data: trend } = useFigure<F01>("f01");
  const [at, setAt] = useState<number | null>(null);
  const loop = useRef(false), pointer = useRef("");
  const strokes = useMemo(() => data && sealStrokes(data), [data]);

  const end = data ? data.year.length - 1 : 0;
  useEffect(() => {
    if (at === null) return;
    const timer = setTimeout(() => setAt(at < end ? at + 1 : loop.current ? 0 : null), at < end ? STEP * (reduced ? 5 : 1) : HOLD);
    return () => clearTimeout(timer);
  }, [at, end, reduced]);
  const ready = !!data && !!trend;
  const start = (again: boolean) => { if (ready) { loop.current = again; setAt(0); } };

  const latest = +TOKENS.latest_year.es;
  const year = data && at !== null ? data.year[at] : latest;
  const value = trend && at !== null ? num(trend.tfr[trend.year.indexOf(year)], lang, 2) : TOKENS.tfr_latest[lang];
  return (
    <figure className="seal">
      <button type="button"
        onPointerEnter={(e) => { if (e.pointerType === "mouse" && !reduced) start(true); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setAt(null); }}
        onPointerDown={(e) => { pointer.current = e.pointerType; }}
        onKeyDown={() => { pointer.current = "key"; }}
        onClick={() => { if (pointer.current !== "mouse" || reduced) { if (at === null) start(false); else setAt(null); } }}>
        <svg viewBox="-248 -248 496 496">
          <g className="strokes" data-ready={!!strokes} data-playing={at !== null}>{strokes?.map((d, i) => <path key={i} className={i === at ? "on" : undefined} d={d} />)}</g>
          <text className="big" y="16">{value}</text>
          <text className="unit" y="46">{t.seal.unit(year)}</text>
        </svg>
        <span className="vh">{t.seal.play}</span>
      </button>
      <figcaption>
        {data ? t.seal.caption(data.year.length, data.year[0], data.year[end]) : " "}
        <span className="if-hover"> {t.seal.hover}</span><span className="if-touch"> {t.seal.tap}</span>
      </figcaption>
    </figure>
  );
});
