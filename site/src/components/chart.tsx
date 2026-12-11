import { useState } from "react";
import { useWidth } from "../lib/hooks";

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Line through the points, as an SVG path. */
export const path = (pts: (readonly [number, number])[]) => (pts.length ? `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}` : "");
/** Closed shape between an upper and a lower line that share their x positions. */
export const band = (xs: number[], a: number[], b: number[]) => `${path(xs.map((x, i) => [x, a[i]] as const))}L${xs.map((x, i) => `${x.toFixed(1)} ${b[i].toFixed(1)}`).reverse().join("L")}Z`;
/** Rough half width of a label, to keep centred text inside the chart. */
export const halfWidth = (text: string, px = 7.8) => (text.length * px) / 2;

/** A responsive chart: measures its width, follows the pointer and shows a small tooltip.
 *  `at` turns a pointer position into an item (a year, an age) or null. */
export function Plot({ heights, label, at, tip, children }: {
  heights: [phone: number, desktop: number]; label: string;
  at?: (x: number, width: number) => number | null;
  tip?: (item: number, width: number) => { x: number; content: React.ReactNode };
  children: (width: number, height: number, hover: number | null) => React.ReactNode;
}) {
  const [box, W] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = heights[W < 560 ? 0 : 1];
  const move = at && ((e: React.PointerEvent<SVGSVGElement>) => setHover(at(e.clientX - e.currentTarget.getBoundingClientRect().left, W)));
  const t = hover != null && tip ? tip(hover, W) : null;
  return (
    <div className="plot" ref={box}>
      {W > 0 && (
        <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={label} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
          {children(W, H, hover)}
        </svg>
      )}
      {t && <div className="tip" style={{ left: clamp(t.x, 92, W - 92) }}>{t.content}</div>}
    </div>
  );
}

/** Horizontal gridlines with their values on the left. */
export function YAxis({ ticks, y, left, width, format = String }: { ticks: number[]; y: (v: number) => number; left: number; width: number; format?: (v: number) => string }) {
  return <>{ticks.map((v) => <g key={v}><path className="grid" d={`M${left} ${y(v)}H${width}`} /><text className="tick" x={left - 7} y={y(v) + 4} textAnchor="end">{format(v)}</text></g>)}</>;
}
