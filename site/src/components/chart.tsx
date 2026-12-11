import { useState } from "react";
import { useT } from "../i18n";
import { useWidth } from "../lib/hooks";

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Line through the points, as an SVG path. */
export const path = (pts: (readonly [number, number])[]) => (pts.length ? `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}` : "");
/** Closed shape between an upper and a lower line that share their x positions. */
export const band = (xs: number[], a: number[], b: number[]) => `${path(xs.map((x, i) => [x, a[i]] as const))}L${xs.map((x, i) => `${x.toFixed(1)} ${b[i].toFixed(1)}`).reverse().join("L")}Z`;
/** Rough half width of a label, to keep centred text inside the chart. */
export const halfWidth = (text: string, px = 7.8) => (text.length * px) / 2;

/** Breaks a label into lines of at most `chars` characters. */
export const wrap = (text: string, chars: number) => text.split(" ").reduce<string[]>((lines, word) => {
  const last = lines[lines.length - 1];
  return last && last.length + word.length < chars ? [...lines.slice(0, -1), `${last} ${word}`] : [...lines, word];
}, []);

/** Moves label positions apart until each is at least `gap` from the next, keeping their order. */
export function spread(at: number[], gap: number, min = -Infinity, max = Infinity): number[] {
  const order = at.map((_, i) => i).sort((a, b) => at[a] - at[b]), out = [...at];
  for (let round = 0; round < 200; round++) {
    for (let k = 1; k < order.length; k++) {
      const a = order[k - 1], b = order[k], push = (gap - (out[b] - out[a])) / 2;
      if (push > 0) { out[a] -= push; out[b] += push; }
    }
    for (const i of order) out[i] = clamp(out[i], min, max);
  }
  return out;
}

/** Years under a chart, with the reader's one in green; ticks that would touch it are left out. */
export function XYears({ years, x, y, width, reader }: { years: number[]; x: (year: number) => number; y: number; width: number; reader?: number | null }) {
  const t = useT(), text = reader ? t.mine(reader) : "", half = halfWidth(text, 8), at = reader ? clamp(x(reader), half, width - half) : 0;
  return <>
    {years.filter((v) => !reader || Math.abs(x(v) - at) > half + 20).map((v) => <text key={v} className="tick" x={x(v)} y={y} textAnchor="middle">{v}</text>)}
    {reader && <><path className="you" d={`M${x(reader)} ${y - 25}l-6 10h12z`} /><text className="label you" x={at} y={y} textAnchor="middle">{text}</text></>}
  </>;
}

/** A responsive chart: measures its width, follows the pointer and shows a small tooltip.
 *  `at` turns a pointer position into an item (a year, an age, a row) or null. A tooltip with a `y` sits above that point. */
/** A value chosen on the chart itself: a click or tap, a drag with the mouse, or the arrow keys. */
export interface PlotPick { value: number; min: number; max: number; name: string; set: (v: number) => void }

export function Plot({ heights, label, at, tip, pick, children }: {
  heights: [phone: number, desktop: number]; label: string; pick?: PlotPick;
  at?: (x: number, width: number, y: number) => number | null;
  tip?: (item: number, width: number) => { x: number; y?: number; content: React.ReactNode };
  children: (width: number, height: number, hover: number | null) => React.ReactNode;
}) {
  const [box, W] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = heights[W < 560 ? 0 : 1];
  const move = at && ((e: React.PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(); setHover(at(e.clientX - b.left, W, e.clientY - b.top)); });
  const t = hover != null && tip ? tip(hover, W) : null;
  const choose = pick && at && ((e: React.MouseEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(), v = at(e.clientX - b.left, W, e.clientY - b.top); if (v != null && v !== pick.value) pick.set(v); });
  const key = pick && ((e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5, Home: -Infinity, End: Infinity };
    if (!(e.key in step)) return;
    e.preventDefault(); pick.set(Math.min(pick.max, Math.max(pick.min, pick.value + step[e.key])));
  });
  // As a slider, the chart's description is the value read out.
  const role = pick ? { className: "chart-svg pick", role: "slider", tabIndex: 0, "aria-label": pick.name, "aria-valuemin": pick.min, "aria-valuemax": pick.max, "aria-valuenow": pick.value, "aria-valuetext": label, onKeyDown: key, onClick: choose }
    : { className: "chart-svg", role: "img", "aria-label": label };
  return (
    <div className="plot" ref={box}>
      {W > 0 && (
        <svg {...role} viewBox={`0 0 ${W} ${H}`} width={W} height={H} onPointerMove={(e) => { move?.(e); if (choose && e.pointerType === "mouse" && e.buttons === 1) choose(e); }} onPointerDown={move} onPointerLeave={() => setHover(null)}>
          {children(W, H, hover)}
        </svg>
      )}
      {t && <div className={t.y === undefined ? "tip" : "tip above"} style={{ left: clamp(t.x, 92, W - 92), top: t.y }}>{t.content}</div>}
    </div>
  );
}

/** Horizontal gridlines with their values on the left. */
export function YAxis({ ticks, y, left, width, format = String }: { ticks: number[]; y: (v: number) => number; left: number; width: number; format?: (v: number) => string }) {
  return <>{ticks.map((v) => <g key={v}><path className="grid" d={`M${left} ${y(v)}H${width}`} /><text className="tick" x={left - 7} y={y(v) + 4} textAnchor="end">{format(v)}</text></g>)}</>;
}
