import { memo } from "react";

/** One woman: a register page with a line filled in for each child, up to three.
 *  `k` is her number of children, or "some" (at least one, the number isn't known) or "blank" (no data yet). */
export const Page = memo(function Page({ k, x = 0, y = 0, hatch }: { k: number | "some" | "blank"; x?: number; y?: number; hatch?: string }) {
  const filled = k === "some" ? 1 : k === "blank" ? 0 : k;
  return (
    <g className={`page ${typeof k === "number" ? `k${k}` : k}${hatch ? " modelled" : ""}`} transform={`translate(${x} ${y})`}>
      <rect className="paper" x=".7" y=".7" width="24.6" height="31.6" rx="1.6" />
      {hatch && k !== 0 && <rect x=".7" y=".7" width="24.6" height="31.6" rx="1.6" fill={`url(#${hatch})`} />}
      {[9, 16.5, 24].map((v, i) => <path key={v} className={i < filled ? "line filled" : "line"} d={`M5.5 ${v}h15`} />)}
    </g>
  );
});
