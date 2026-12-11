import { memo, useMemo } from "react";
import { ORDERS, useFigure, type F03, type Order } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { usePlayback } from "../lib/hooks";
import { fill, TOKENS } from "../lib/tokens";
import { useParam, useReader, useYearParam } from "../lib/url";
import { Plot, YAxis, clamp, halfWidth, path, spread } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, PlayButton, Waiting } from "./figure";

/** 1980 is the last year at replacement level, as in F01 and F02 (docs/DECISIONS.md, Years). */
const ID = "edad", BASE = TOKENS.replacement_last_year.value;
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
  const [reader] = useReader();
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const i = year - first, shown = [...new Set([BASE, ...(mine ? [mine] : []), year])];
  const share = (v: number | null) => (v == null ? all.noData : pct(v, lang));
  const csv = () => [t.csv, ...data.year.flatMap((y, k) => data.age.map((a, j) => [y, a, data.rate[order][k][j]]))];
  const table = () => [[t.table, ...shown.map(String)], ...data.age.map((a, j) => [String(a), ...shown.map((y) => data.rate[order][y - first][j])])];
  return (
    <>
      <div className="controls">
        <span className="year">{year}</span>
        <PlayButton playing={playing} onClick={toggle} />
        <input type="range" min={first} max={last} value={year} aria-label={all.year} onChange={(e) => { stop(); setYear(+e.target.value); }} />
        {mine && mine !== year && <button type="button" className="jump mine" onClick={() => { stop(); setYear(mine); }}>{all.mine(mine)}</button>}
      </div>
      <Choice label={t.orderLabel} value={order} options={ORDERS.map((o) => ({ id: o, label: t.orders[o] }))} onChange={(o) => setParam(PARAM[o])} />
      <p className="axis-title">{t.axis[order]}</p>
      <Curves data={data} order={order} year={year} mine={mine} />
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

function Curves({ data, order, year, mine }: { data: F03; order: Order; year: number; mine: number | null }) {
  const all = useT(), t = all.f03, lang = useLang();
  const n = data.age.length, a0 = data.age[0], rates = data.rate[order];
  const row = (y: number) => rates[y - data.year[0]], cur = row(year), base = row(BASE);
  const others = [...new Set([BASE, ...(mine ? [mine] : [])])].filter((y) => y !== year), named = (y: number) => (y === mine ? all.mine(y) : String(y));
  const max = useMemo(() => Math.max(...rates.flat()) * 1.01, [rates]);
  const median = data.percentiles[order].p50[year - data.year[0]];
  const medianText = `${t.median[order]}: ${median == null ? all.noData : num(median, lang, 1)}`;
  const stepOf = (W: number) => (W - LEFT) / n;
  return (
    <Plot heights={[310, 420]} label={`${t.axis[order]}, ${year}. ${medianText}.`}
      at={(x, W) => { const j = Math.floor((x - LEFT) / stepOf(W)); return j >= 0 && j < n ? j : null; }}
      tip={(j, W) => ({ x: LEFT + (j + 0.5) * stepOf(W), content: <>
        <b>{t.old(data.age[j])}</b>{[year, ...others].map((y) => <span key={y}>{named(y)}: {t.per(num(row(y)[j], lang, 1))}</span>)}
      </> })}>
      {(W, H, hover) => {
        const step = stepOf(W), X = (j: number) => LEFT + (j + 0.5) * step, Y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / max);
        const line = (r: number[]) => path(r.map((v, j) => [X(j), Y(v)]));
        const peak = (r: number[]) => { const j = r.indexOf(Math.max(...r)); return [X(j), Y(r[j])]; };
        const [px, py] = peak(cur), [bx, by] = peak(base);
        // The reader's label starts at its curve's peak and runs to the right, clear of the axis and of the other two.
        const own = mine && mine !== year && mine !== BASE ? peak(row(mine)) : null, ownText = mine ? all.mine(mine) : "";
        const labels = own ? spread([by - 7, own[1] - 7, py - 9], 22) : [by - 7, 0, py - 9];
        const ownX = own ? Math.min(own[0] + 8, W - 2 * halfWidth(ownText, 8.2)) : 0;
        const mx = median == null ? null : LEFT + (median - a0) * step, half = halfWidth(medianText);
        return <>
          <YAxis ticks={ticksFor(max)} y={Y} left={LEFT} width={W} />
          <Ghosts rates={rates} W={W} H={H} line={line} />
          <path className="wash" d={`${line(cur)}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z`} />
          {year !== BASE && <path className={mine === BASE ? "current mine" : "compare"} d={line(base)} />}
          {own && <path className="current mine" d={line(row(mine!))} />}
          <path className="current" d={line(cur)} />
          <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
          {data.age.map((a, j) => a % 5 === 0 && <text key={a} className="tick" x={X(j)} y={Y(0) + 18} textAnchor="middle">{a}</text>)}
          {year !== BASE && <text className={mine === BASE ? "label you halo" : "label quiet halo"} x={mine === BASE ? bx + 12 : bx - 8} y={labels[0]} textAnchor={mine === BASE ? "start" : "end"}>{named(BASE)}</text>}
          {own && <text className="label you halo" x={ownX} y={labels[1]}>{ownText}</text>}
          <text className="label big halo" x={px + 9} y={labels[2]}>{year}</text>
          {mx != null && <g className="median">
            <path d={`M${mx} ${Y(0)}v30`} /><circle cx={mx} cy={Y(0)} r="6" />
            <text className="label" x={clamp(mx, half, W - half)} y={Y(0) + 47} textAnchor="middle">{medianText}</text>
          </g>}
          {hover != null && <path className="cross" d={`M${X(hover)} ${TOP}V${Y(0)}`} />}
        </>;
      }}
    </Plot>
  );
}

/** One fine line per year. Only redrawn when the size or the birth order changes. */
const Ghosts = memo(function Ghosts({ rates, line }: { rates: number[][]; W: number; H: number; line: (r: number[]) => string }) {
  return <>{rates.map((r, i) => <path key={i} className="ghost" d={line(r)} />)}</>;
}, (a, b) => a.rates === b.rates && a.W === b.W && a.H === b.H);
