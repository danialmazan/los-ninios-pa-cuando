import { useFigure, type F01 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam, useReader } from "../lib/url";
import { Plot, YAxis, band, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Waiting } from "./figure";

const ID = "hijos-por-mujer", LOW = 1.5;
const VIEWS = ["espana", "paises"] as const;
type View = (typeof VIEWS)[number];
const parseView = (v: string) => (VIEWS as readonly string[]).includes(v) ? v as View : null;
/** Years named on the chart, and the side their label goes on. */
const NOTES: [year: number, side: 1 | -1][] = [[1939, 1], [1964, -1], [1998, 1], [2008, -1], [2024, 1]];

/** F01: children per woman since 1922, and other countries in the latest year they all have. */
export function Trend() {
  const t = useT().f01;
  const { data, failed } = useFigure<F01>("f01");
  return (
    <article className="figure" id={ID} data-chart="f01">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F01 }) {
  const all = useT(), t = all.f01, lang = useLang();
  const [view, setView] = useParam<View>("vista", "espana", parseView);
  const [reader] = useReader();
  const spain = view === "espana", first = data.year[0];
  const mine = reader && reader >= first ? reader : null;
  const tfr = (y: number) => num(data.tfr[y - first], lang, 2);
  const csv = () => spain
    ? [t.csv, ...data.year.map((y, i) => [y, data.tfr[i], data.births[i]])]
    : [t.csvPeers, ...data.peers.code.map((c, i) => [t.countries[c], data.peers.year, data.peers.tfr[i], data.peers.source[i]])];
  const table = () => spain
    ? [t.csv, ...data.year.map((y, i) => [String(y), tfr(y), data.births[i]])]
    : [[t.csvPeers[0], String(data.peers.year)], ...data.peers.code.map((c, i) => [t.countries[c], num(data.peers.tfr[i], lang, 2)])];
  return (
    <>
      <Choice label={t.viewLabel} value={view} options={VIEWS.map((v) => ({ id: v, label: t.views[v](data.peers.year) }))} onChange={setView} />
      <p className="axis-title">{spain ? t.axis : t.axisPeers(data.peers.year)}</p>
      {spain ? <Spain data={data} reader={mine} /> : <Peers data={data} />}
      {spain && mine && <p className="yours"><svg viewBox="0 0 12 10" aria-hidden="true"><path className="you" d="M6 0l6 10H0z" /></svg>{t.yours(mine, tfr(mine))}</p>}
      <p className="source"><strong>{all.kind.observed}.</strong> {spain ? `${t.note(data.lower_quality_until + 1)} ${t.covid(num(-data.covid_dip_pct, lang, 0))} ` : ""}{all.source}: {spain ? t.source : t.sourcePeers}</p>
      <ChartMenu file="hijos-por-mujer" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: spain ? t.axis : t.axisPeers(data.peers.year), source: `${all.kind.observed}. ${all.source}: ${spain ? t.source : t.sourcePeers}`, section: ID }} />
    </>
  );
}

const LEFT = 30, RIGHT = 12, TOP = 16, BOTTOM = 38;

function Spain({ data, reader }: { data: F01; reader: number | null }) {
  const t = useT().f01, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1], std = data.lower_quality_until + 1;
  const v = (y: number) => data.tfr[y - first];
  // From the first year under 1.5 that is followed only by years under 1.5.
  const under = last + 1 - [...data.tfr].reverse().findIndex((x) => x >= LOW);
  const X = (y: number, W: number) => LEFT + ((y - first) / (last - first)) * (W - LEFT - RIGHT);
  return (
    <Plot heights={[330, 430]} label={t.label(first, last, num(v(first), lang, 2), num(v(last), lang, 2))}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT) / (W - LEFT - RIGHT)) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: <><b>{y}</b><span>{t.tip(num(v(y), lang, 2))}</span><span>{t.births(num(data.births[y - first], lang))}</span></> })}>
      {(W, H, hover) => {
        const Y = (n: number) => TOP + (H - TOP - BOTTOM) * (1 - n / 4.4), x = (y: number) => X(y, W);
        const seg = (a: number, b: number) => data.year.filter((y) => y >= a && y <= b);
        const low = seg(under, last);
        return <>
          <YAxis ticks={[0, 1, 2, 3, 4]} y={Y} left={LEFT} width={W} />
          <path className="wash" d={band(low.map(x), low.map(() => Y(LOW)), low.map((y) => Y(v(y))))} />
          <path className="ref" d={`M${LEFT} ${Y(LOW)}H${W}`} />
          <text className="label quiet halo" x={LEFT + 4} y={Y(LOW) + 18}>{t.low(num(LOW, lang, 1))}</text>
          <path className="early" d={path(seg(first, std).map((y) => [x(y), Y(v(y))]))} />
          <path className="current" d={path(seg(std, last).map((y) => [x(y), Y(v(y))]))} />
          <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
          {data.year.filter((y) => y % (W < 560 ? 20 : 10) === 0).map((y) => <text key={y} className="tick" x={x(y)} y={Y(0) + 28} textAnchor="middle">{y}</text>)}
          {NOTES.map(([y, side]) => (
            <g key={y}>
              <circle className="dot" cx={x(y)} cy={Y(v(y))} r="4.5" />
              <text className="label halo" x={Math.min(x(y), W - 15)} y={Y(v(y)) + (side > 0 ? 22 : -27)} textAnchor="middle">{num(v(y), lang, 2)}</text>
              <text className="tick halo" x={Math.min(x(y), W - 15)} y={Y(v(y)) + (side > 0 ? 38 : -12)} textAnchor="middle">{y}</text>
            </g>
          ))}
          {reader && <path className="you" d={`M${x(reader)} ${Y(0) + 2}l-6 10h12z`} />}
          {reader && <circle className="dot you-dot" cx={x(reader)} cy={Y(v(reader))} r="5" />}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
        </>;
      }}
    </Plot>
  );
}

function Peers({ data }: { data: F01 }) {
  const t = useT().f01, lang = useLang();
  const { code, tfr, year } = data.peers, row = 40, top = 6, max = Math.max(...tfr), H = top + row * code.length;
  return (
    <Plot heights={[H, H]} label={`${t.axisPeers(year)}: ${code.map((c, i) => `${t.countries[c]}, ${num(tfr[i], lang, 2)}`).join("; ")}.`}>
      {(W) => {
        const left = W < 560 ? 112 : 130, w = (n: number) => (n / max) * (W - left - 56);
        return code.map((c, i) => {
          const y = top + i * row, es = c === "ES";
          return (
            <g key={c}>
              <text className={es ? "label" : "name"} x={left - 12} y={y + 17} textAnchor="end">{t.countries[c]}</text>
              <path className={es ? "bar strong" : "bar"} d={`M${left} ${y}h${w(tfr[i]) - 4}a4 4 0 0 1 4 4v16a4 4 0 0 1 -4 4H${left}z`} />
              <text className="label" x={left + w(tfr[i]) + 8} y={y + 17}>{num(tfr[i], lang, 2)}</text>
            </g>
          );
        });
      }}
    </Plot>
  );
}
