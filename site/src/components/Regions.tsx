import { useMemo } from "react";
import { useFigure, type F12 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { usePlayback, useWidth } from "../lib/hooks";
import { fill } from "../lib/tokens";
import { useNumberParam, useParam, useReader, useYearParam } from "../lib/url";
import { Plot, XYears, YAxis, clamp, halfWidth, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, PlayButton, Waiting } from "./figure";

/** Madrid to start with: the region most readers live in or know. */
const ID = "comunidades", REGION = 13;
const MEASURES = ["tfr", "mab", "abroad"] as const;
type Measure = (typeof MEASURES)[number];
const PARAM: Record<Measure, string> = { tfr: "hijos", mab: "edad", abroad: "origen" };
const parseMeasure = (v: string) => (Object.values(PARAM).includes(v) ? v : null);
/** Five steps per measure: where each one starts, its colours, and the chart's scale. */
const SCALE: Record<Measure, { cuts: number[]; ramp: string; digits: number; line: string; from: number; to: number; ticks: number[] }> = {
  tfr: { cuts: [1, 1.3, 1.5, 2.1], ramp: "blue", digits: 2, line: "var(--fewer)", from: .6, to: 3.5, ticks: [1, 1.5, 2, 2.5, 3] },
  mab: { cuts: [29, 31, 32, 33], ramp: "ochre", digits: 1, line: "var(--later)", from: 27, to: 34, ticks: [28, 30, 32, 34] },
  abroad: { cuts: [10, 20, 30, 40], ramp: "green", digits: 0, line: "var(--abroad)", from: 0, to: 55, ticks: [0, 10, 20, 30, 40, 50] },
};
/** One tile per region, roughly where it is: [column, row]. */
const TILES: Record<number, [number, number]> = {
  12: [0, 0], 3: [1, 0], 6: [2, 0], 16: [3, 0], 15: [4, 0], 7: [2, 1], 17: [3, 1], 2: [4, 1], 9: [5, 1],
  11: [1, 2], 13: [2, 2], 8: [3, 2], 10: [4, 2], 4: [5, 2], 1: [2, 3], 14: [3, 3], 5: [0, 4], 18: [2, 4], 19: [3, 4],
};

/** F12: regions on a tile map, year by year, and the chosen one's line. */
export function Regions() {
  const t = useT().f12;
  const { data, failed } = useFigure<F12>("f12");
  return (
    <article className="figure" id={ID} data-chart="f12">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F12 }) {
  const all = useT(), t = all.f12, lang = useLang();
  const [param, setParam] = useParam<string>("mapa", PARAM.tfr, parseMeasure);
  const measure = MEASURES.find((m) => PARAM[m] === param)!, s = SCALE[measure];
  const last = data.year[data.year.length - 1];
  const first = data.year[data[measure][0].findIndex((v) => v != null)]; // births by mother's birthplace start later
  const [chosen, setYear] = useYearParam("anio_mapa", last, data.year[0], last);
  const [region, setRegion] = useNumberParam("comunidad", REGION, 1, 19);
  const year = Math.max(chosen, first);
  const { playing, toggle, stop } = usePlayback(first, last, year, setYear, 240);
  const [reader] = useReader();
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const at = (code: number, m: Measure = measure, y = year) => data[m][code][y - data.year[0]];
  const f = (v: number | null, m: Measure = measure) => (v == null ? all.noData : `${num(v, lang, SCALE[m].digits)}`);
  const unit = measure === "abroad" ? (lang === "es" ? " %" : "%") : "";
  const step = (v: number) => s.cuts.filter((c) => v >= c).length;
  const cut = (v: number) => num(v, lang, measure === "tfr" && v % 1 ? 1 : 0);
  const keys = [t.under(cut(s.cuts[0])), ...s.cuts.slice(1).map((c, i) => t.between(cut(s.cuts[i]), cut(c))), t.over(cut(s.cuts[3]))];
  const csv = () => [t.csv, ...data.code.flatMap((c) => data.year.map((y, i) => [t.names[c], y, data.tfr[c][i], data.mab[c][i], data.abroad[c][i]]))];
  const table = () => [[`${t.region}, ${year}`, ...MEASURES.map((m) => t.axis[m])], ...[...data.code].sort((a, b) => (at(b) ?? 0) - (at(a) ?? 0)).map((c) => [t.names[c], ...MEASURES.map((m) => f(at(c, m), m))])];
  return (
    <>
      <Choice label={all.show} value={param} options={MEASURES.map((m) => ({ id: PARAM[m], label: t.measures[m] }))} onChange={setParam} />
      <div className="controls">
        <span className="year">{year}</span>
        <PlayButton playing={playing} onClick={toggle} />
        <input type="range" min={first} max={last} value={year} aria-label={all.year} onChange={(e) => { stop(); setYear(+e.target.value); }} />
        {mine && mine !== year && <button type="button" className="jump mine" onClick={() => { stop(); setYear(mine); }}>{all.mine(mine)}</button>}
      </div>
      <div className="two">
        <div>
          <p className="axis-title">{t.axis[measure]}, {year}</p>
          <TileMap {...{ data, year, region, s, step }} value={(c) => f(at(c))} raw={at} onPick={setRegion} />
          <ul className="keys steps" aria-label={t.axis[measure]}>{keys.map((k, i) => <li key={k}><i style={{ background: `var(--${s.ramp}${i})` }} aria-hidden="true" />{k}</li>)}</ul>
        </div>
        <div>
          <p className="axis-title"><strong>{t.lines(t.names[region])}.</strong> {t.hint}</p>
          <Trends {...{ data, measure, region, year, first, mine }} s={s} f={(v) => f(v) + unit} />
        </div>
      </div>
      <p className="source"><strong>{all.kind.observed}.</strong> {t.note} {measure === "abroad" ? `${all.f09.padron} ` : ""}{all.source}: {t.source}</p>
      <ChartMenu file="comunidades" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: `${t.axis[measure]}, ${year}`, source: `${all.kind.observed}. ${all.source}: ${t.source}`, section: ID,
          legend: keys.map((label, i) => ({ label, color: `var(--${s.ramp}${i})` })) }} />
    </>
  );
}

type Scale = (typeof SCALE)[Measure];

function TileMap({ data, year, region, s, step, value, raw, onPick }: {
  data: F12; year: number; region: number; s: Scale; step: (v: number) => number; value: (code: number) => string; raw: (code: number) => number | null; onPick: (code: number) => void;
}) {
  const t = useT().f12;
  const [box, W] = useWidth<HTMLDivElement>();
  const cell = W / 6, gap = 3, codes = data.code.slice(1);
  // The arrow keys go to the nearest tile in that direction.
  const keys = (e: React.KeyboardEvent) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!way) return;
    e.preventDefault();
    const [c0, r0] = TILES[region], far = (c: number) => { const dc = TILES[c][0] - c0, dr = TILES[c][1] - r0, ahead = dc * way[0] + dr * way[1]; return ahead > 0 ? ahead + 2 * Math.abs(way[0] ? dr : dc) : Infinity; };
    const next = [...codes].sort((a, b) => far(a) - far(b))[0];
    if (far(next) < Infinity) { onPick(next); box.current?.querySelector<SVGGElement>(`[data-code="${next}"]`)?.focus(); }
  };
  return (
    <div className="plot map" ref={box}>
      {W > 0 && (
        <svg className="chart-svg" viewBox={`0 0 ${W} ${cell * 5}`} width={W} height={cell * 5} role="radiogroup" aria-label={`${t.region}, ${year}`} onKeyDown={keys}>
          {codes.map((c) => {
            const [col, row] = TILES[c], v = raw(c), k = v == null ? null : step(v), on = k == null ? "var(--ink)" : `var(--on-${s.ramp}${k})`;
            return (
              <g key={c} className="tile" data-code={c} role="radio" aria-checked={c === region} aria-label={`${t.names[c]}: ${value(c)}`} tabIndex={c === region ? 0 : -1} onClick={() => onPick(c)}>
                <title>{`${t.names[c]}: ${value(c)}`}</title>
                <rect x={col * cell + gap / 2} y={row * cell + gap / 2} width={cell - gap} height={cell - gap} rx="4" style={{ fill: k == null ? "transparent" : `var(--${s.ramp}${k})` }} />
                <text className="abbr" x={(col + .5) * cell} y={(row + .5) * cell - 5} textAnchor="middle" style={{ fill: on }}>{t.abbr[c]}</text>
                <text className="label" x={(col + .5) * cell} y={(row + .5) * cell + 14} textAnchor="middle" style={{ fill: on }}>{v == null ? "–" : value(c)}</text>
              </g>
            );
          })}
          <rect className="picked" x={TILES[region][0] * cell + gap / 2} y={TILES[region][1] * cell + gap / 2} width={cell - gap} height={cell - gap} rx="4" />
        </svg>
      )}
    </div>
  );
}

const LEFT = 34, RIGHT = 16, TOP = 16, BOTTOM = 34;

function Trends({ data, measure, region, year, first, mine, s, f }: { data: F12; measure: Measure; region: number; year: number; first: number; mine: number | null; s: Scale; f: (v: number | null) => string }) {
  const t = useT().f12, lang = useLang();
  const y0 = data.year[0], last = data.year[data.year.length - 1], years = data.year.filter((y) => y >= first), lines = data[measure];
  const X = (y: number, W: number) => LEFT + 4 + ((y - first) / (last - first)) * (W - LEFT - RIGHT - 4);
  const v = (c: number, y: number) => lines[c][y - y0]!;
  return (
    <Plot heights={[280, 350]} label={`${t.names[region]}: ${f(v(region, first))}, ${first}; ${f(v(region, last))}, ${last}. ${t.names[0]}: ${f(v(0, first))}, ${first}; ${f(v(0, last))}, ${last}.`}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT - 4) / (W - LEFT - RIGHT - 4)) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: <><b>{y}</b><span>{t.names[region]}: {f(v(region, y))}</span><span>{t.names[0]}: {f(v(0, y))}</span></> })}>
      {(W, H, hover) => {
        const Y = (n: number) => TOP + (H - TOP - BOTTOM) * (1 - (n - s.from) / (s.to - s.from)), x = (y: number) => X(y, W);
        const line = (c: number) => path(years.map((y) => [x(y), Y(v(c, y))]));
        // Both names stay clear of both lines: the higher figure's goes above them, the other's below.
        const a = v(region, year), b = v(0, year);
        const tag = (name: string, n: number, up: boolean, color: string) => {
          const text = `${name}: ${f(n)}`, half = halfWidth(text, 8.4) + 8, cx = clamp(x(year), LEFT + half, W - half);
          const ys = years.filter((y) => Math.abs(x(y) - cx) <= half).flatMap((y) => [Y(v(region, y)), Y(v(0, y))]);
          return <g>
            <circle className="dot" cx={x(year)} cy={Y(n)} r="5" style={{ fill: color }} />
            <text className="label halo" x={cx} y={clamp(up ? Math.min(...ys) - 12 : Math.max(...ys) + 23, TOP + 4, H - BOTTOM - 6)} textAnchor="middle"><tspan style={{ fill: color }}>● </tspan>{text}</text>
          </g>;
        };
        return <>
          <YAxis ticks={s.ticks} y={Y} left={LEFT} width={W} format={(n) => num(n, lang, n % 1 ? 1 : 0)} />
          <Ghosts codes={data.code.slice(1)} line={line} id={`${measure}-${W}-${H}`} />
          <path className="age-line" d={`M${x(year)} ${TOP}V${H - BOTTOM}`} />
          <path className="current national" d={line(0)} />
          <path className="current" style={{ stroke: s.line }} d={line(region)} />
          <XYears years={years.filter((y) => y % (last - first > 25 ? 10 : 5) === 0)} x={x} y={H - 6} width={W} reader={mine} />
          {tag(t.names[0], b, b > a, "var(--ink)")}{tag(t.names[region], a, a >= b, s.line)}
          {hover != null && hover !== year && <path className="cross" d={`M${x(hover)} ${TOP}V${H - BOTTOM}`} />}
        </>;
      }}
    </Plot>
  );
}

/** One fine line per region, only redrawn when the measure or the size changes. */
function Ghosts({ codes, line, id }: { codes: number[]; line: (c: number) => string; id: string }) {
  return useMemo(() => <>{codes.map((c) => <path key={c} className="ghost" d={line(c)} />)}</>, [id]); // eslint-disable-line react-hooks/exhaustive-deps
}
