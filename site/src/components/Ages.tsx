import { useCallback, useMemo, useState } from "react";
import { ORDERS, useFigure, type F03, type Order } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { useWidth, usePlayback } from "../lib/hooks";
import { fill } from "../lib/tokens";
import { useParam, useYearParam } from "../lib/url";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, PlayButton, Waiting } from "./figure";

const ID = "edad", BASE = 1980;
/** Order in the URL (?hijo=2), the same in both languages. */
const PARAM: Record<Order, string> = { first: "1", second: "2", third_plus: "3", all: "todos" };
const parseOrder = (v: string) => (Object.values(PARAM).includes(v) ? v : null);

/** F03: ages at birth. Every year is a fine line and the chosen year is bold. */
export function Ages() {
  const t = useT().f03;
  const { data, failed } = useFigure<F03>("f03");
  return (
    <article className="figure" id={ID} data-chart="f03">
      <FigureHead title={t.title} dek={t.dek} explains={[0]} />
      {data ? <AgesChart data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function AgesChart({ data }: { data: F03 }) {
  const all = useT(), t = all.f03, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1];
  const [year, setYear] = useYearParam("anio", last, first, last);
  const [param, setParam] = useParam("hijo", PARAM.first, parseOrder);
  const order = ORDERS.find((o) => PARAM[o] === param)!;
  const { playing, toggle, stop } = usePlayback(first, last, year, setYear, 190);
  const i = year - first;
  const share = (v: number | null) => (v == null ? all.noData : pct(v, lang));
  const base = BASE - first;
  const csv = () => [t.csv, ...data.year.flatMap((y, k) => data.age.map((a, j) => [y, a, data.rate[order][k][j]]))];
  const table = () => [[t.table, String(BASE), ...(year === BASE ? [] : [String(year)])],
    ...data.age.map((a, j) => [String(a), data.rate[order][base][j], ...(year === BASE ? [] : [data.rate[order][i][j]])])];
  return (
    <>
      <div className="controls">
        <span className="year">{year}</span>
        <PlayButton playing={playing} onClick={toggle} />
        <input type="range" min={first} max={last} value={year} aria-label={all.year} onChange={(e) => { stop(); setYear(+e.target.value); }} />
      </div>
      <Choice label={t.orderLabel} value={order} options={ORDERS.map((o) => ({ id: o, label: t.orders[o] }))} onChange={(o) => setParam(PARAM[o])} />
      <p className="axis-title">{t.axis[order]}</p>
      <Curves data={data} order={order} year={year} />
      <dl className="facts">
        <div><dt>{t.under20}</dt><dd>{share(data.under20[i])}</dd></div>
        <div><dt>{t.over40}</dt><dd>{share(data.over40[i])}</dd></div>
      </dl>
      <p className="source"><strong>{all.kind.observed}.</strong> {t.note(first, last)} {all.source}: {t.source}</p>
      <ChartMenu file="edad-al-nacimiento" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: `${t.axis[order]}, ${year}`, source: `${all.kind.observed}. ${all.source}: ${t.source}`, section: ID }} />
    </>
  );
}

const LEFT = 34, TOP = 34, BOTTOM = 62;
const ticksFor = (max: number) => { const step = [10, 20, 25, 50].find((s) => max / s < 5) ?? 50; return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step); };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function Curves({ data, order, year }: { data: F03; order: Order; year: number }) {
  const all = useT(), t = all.f03, lang = useLang();
  const [box, W] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = W < 560 ? 310 : 420, n = data.age.length, step = (W - LEFT) / n, a0 = data.age[0];
  const rates = data.rate[order], cur = rates[year - data.year[0]], base = rates[BASE - data.year[0]];
  const max = useMemo(() => Math.max(...rates.flat()) * 1.01, [rates]);
  const X = useCallback((j: number) => LEFT + (j + 0.5) * step, [step]);
  const Y = useCallback((v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / max), [H, max]);
  const line = useCallback((r: number[]) => `M${r.map((v, j) => `${X(j).toFixed(1)} ${Y(v).toFixed(1)}`).join("L")}`, [X, Y]);
  const ghosts = useMemo(() => rates.map((r, i) => <path key={i} className="ghost" d={line(r)} />), [rates, line]);
  const peak = (r: number[]) => { const j = r.indexOf(Math.max(...r)); return [X(j), Y(r[j])]; };
  const [px, py] = peak(cur), [bx, by] = peak(base);
  const median = data.percentiles[order].p50[year - data.year[0]];
  const mx = median == null ? null : LEFT + (median - a0) * step;
  const medianText = `${t.median[order]}: ${median == null ? all.noData : num(median, lang, 1)}`;
  const half = medianText.length * 3.9; // rough half width, to keep the label inside the chart
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const j = Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - LEFT) / step);
    setHover(j >= 0 && j < n ? j : null);
  };
  return (
    <div className="plot" ref={box}>
      {W > 0 && (
        <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`${t.axis[order]}, ${year}. ${medianText}.`}
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
          {ticksFor(max).map((v) => <g key={v}><path className="grid" d={`M${LEFT} ${Y(v)}H${W}`} /><text className="tick" x={LEFT - 7} y={Y(v) + 4} textAnchor="end">{v}</text></g>)}
          {ghosts}
          <path className="wash" d={`${line(cur)}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z`} />
          {year !== BASE && <path className="compare" d={line(base)} />}
          <path className="current" d={line(cur)} />
          <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
          {data.age.map((a, j) => a % 5 === 0 && <text key={a} className="tick" x={X(j)} y={Y(0) + 18} textAnchor="middle">{a}</text>)}
          {year !== BASE && <text className="label quiet halo" x={bx - 8} y={by - 7} textAnchor="end">{BASE}</text>}
          <text className="label big halo" x={px + 9} y={py - 9}>{year}</text>
          {mx != null && <g className="median">
            <path d={`M${mx} ${Y(0)}v30`} /><circle cx={mx} cy={Y(0)} r="6" />
            <text className="label" x={clamp(mx, half, W - half)} y={Y(0) + 47} textAnchor="middle">{medianText}</text>
          </g>}
          {hover != null && <path className="cross" d={`M${X(hover)} ${TOP}V${Y(0)}`} />}
        </svg>
      )}
      {hover != null && (
        <div className="tip" style={{ left: clamp(X(hover), 84, W - 84) }}>
          <b>{t.old(data.age[hover])}</b>
          <span>{year}: {t.per(num(cur[hover], lang, 1))}</span>
          {year !== BASE && <span>{BASE}: {t.per(num(base[hover], lang, 1))}</span>}
        </div>
      )}
    </div>
  );
}
