import { useFigure, type F01 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill, TOKENS } from "../lib/tokens";
import { useParam, useReader } from "../lib/url";
import { Plot, XYears, YAxis, band, path, spread } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Callout, FigureHead, Waiting } from "./figure";

const ID = "hijos-por-mujer", LOW = TOKENS.replacement.value;
/** The peaks, the lows and the last year at replacement level, and where each label goes. */
const NOTES: [year: number, side: "above" | "below" | "right"][] = [[1939, "below"], [1964, "above"], [TOKENS.replacement_last_year.value, "right"], [1998, "below"], [2008, "above"], [2024, "below"]];
const parsePeers = (v: string) => (v === "paises" ? v : null);

/** F01: children per woman since 1922 against replacement level, with other countries on request. */
export function Trend() {
  const t = useT().f01;
  const { data, failed } = useFigure<F01>("f01");
  return (
    <article className="figure" id={ID} data-chart="f01">
      <FigureHead title={t.title} dek={t.dek} />
      <Callout title={t.whyTitle} text={t.why} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F01 }) {
  const all = useT(), t = all.f01, lang = useLang();
  const [view, setView] = useParam<string>("vista", "espana", parsePeers);
  const [reader] = useReader();
  const peers = view === "paises", first = data.year[0], last = data.year[data.year.length - 1];
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const tfr = (y: number) => num(data.tfr[y - first], lang, 2);
  const { code, year, source } = data.peers;
  const csv = () => [t.csv, ...data.year.map((y, i) => [t.countries.ES, y, data.tfr[i], data.births[i], y > data.lower_quality_until ? "INE" : "HFD"]),
    ...code.flatMap((c, i) => (c === "ES" ? [] : [[t.countries[c], year, data.peers.tfr[i], null, source[i]]]))];
  const table = () => (peers
    ? [[t.csv[0], String(year)], ...code.map((c, i) => [t.countries[c], num(data.peers.tfr[i], lang, 2)])]
    : [t.csv.slice(1, 4), ...data.year.map((y, i) => [String(y), tfr(y), data.births[i]])]);
  const from = peers ? t.sourcePeers : t.source;
  return (
    <>
      <div className="controls"><button type="button" className="jump" onClick={() => setView(peers ? "espana" : "paises")}>{peers ? t.peersOff : t.peersOn}</button></div>
      <p className="axis-title">{t.axis}</p>
      <Chart data={data} reader={mine} peers={peers} />
      {mine && <p className="yours">{t.yours(mine, tfr(mine))}</p>}
      <p className="source"><strong>{all.kind.observed}.</strong> {t.note(data.lower_quality_until + 1)} {t.covid(num(-data.covid_dip_pct, lang, 0))} {all.source}: {from}</p>
      <ChartMenu file="hijos-por-mujer" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.axis, source: `${all.kind.observed}. ${all.source}: ${from}`, section: ID }} />
    </>
  );
}

const LEFT = 30, TOP = 16, BOTTOM = 38, R = 4.5;
/** Room on the right for the other countries' dots and names. */
const room = (W: number, peers: boolean) => (peers ? (W < 560 ? 140 : 190) : 12);

function Chart({ data, reader, peers }: { data: F01; reader: number | null; peers: boolean }) {
  const t = useT().f01, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1], std = data.lower_quality_until + 1;
  const v = (y: number) => data.tfr[y - first], two = (n: number) => num(n, lang, 2);
  const X = (y: number, W: number) => LEFT + ((y - first) / (last - first)) * (W - LEFT - room(W, peers));
  const list = data.peers.code.map((c, i) => ({ c, v: data.peers.tfr[i] })).sort((a, b) => b.v - a.v);
  return (
    <Plot heights={[340, 450]} label={t.label(first, last, two(v(first)), two(v(last))) + (peers ? ` ${t.peersTitle(data.peers.year)}: ${list.map((p) => `${t.countries[p.c]}, ${two(p.v)}`).join("; ")}.` : "")}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT) / (W - LEFT - room(W, peers))) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: <><b>{y}</b><span>{t.tip(two(v(y)))}</span><span>{t.births(num(data.births[y - first], lang))}</span></> })}>
      {(W, H, hover) => {
        const phone = W < 560, Y = (n: number) => TOP + (H - TOP - BOTTOM) * (1 - n / 4.4), x = (y: number) => X(y, W), end = x(last);
        const seg = (a: number, b: number) => data.year.filter((y) => y >= a && y <= b);
        const low = seg(TOKENS.below_replacement_since.value, last);
        const note = ([y, side]: (typeof NOTES)[number]) => {
          if (peers && y === data.peers.year) return null; // it's in the list of countries
          if (phone && y === 1939) return null; // no room beside the name of the dashed line
          const at = side === "right" ? x(y) + 10 : Math.min(x(y), W - 18), py = Y(v(y)), anchor = side === "right" ? "start" : "middle";
          const [dv, dy] = { above: [-27, -12], below: [22, 38], right: [-13, 2] }[side];
          return (
            <g key={y}>
              <circle className="dot" cx={x(y)} cy={py} r={R} />
              <text className={side === "above" ? "label" : "label halo"} x={at} y={py + dv} textAnchor={anchor}>{two(v(y))}</text>
              <text className={side === "above" ? "tick" : "tick halo"} x={at} y={py + dy} textAnchor={anchor}>{y}</text>
            </g>
          );
        };
        return <>
          <YAxis ticks={[0, 1, 2, 3, 4]} y={Y} left={LEFT} width={end} />
          <path className="wash" d={band(low.map(x), low.map(() => Y(LOW)), low.map((y) => Y(v(y))))} />
          <path className="ref" d={`M${LEFT} ${Y(LOW)}H${end}`} />
          <text className="label quiet halo" x={LEFT + 4} y={Y(LOW) + 19}>{phone && peers ? num(LOW, lang, 1) : t.low(num(LOW, lang, 1))}</text>
          <path className="early" d={path(seg(first, std).map((y) => [x(y), Y(v(y))]))} />
          <path className="current" d={path(seg(std, last).map((y) => [x(y), Y(v(y))]))} />
          <path className="zero" d={`M${LEFT} ${Y(0)}H${end}`} />
          <XYears years={data.year.filter((y) => y % (phone ? (peers ? 40 : 20) : 10) === 0)} x={x} y={Y(0) + 28} width={peers ? end + 30 : W} reader={reader} />
          {NOTES.map(note)}
          {peers && <Peers list={list} x={x(data.peers.year)} Y={Y} left={W - room(W, true) + (phone ? 42 : 60)} phone={phone} title={t.peersTitle(data.peers.year)} bottom={H - BOTTOM} />}
          {reader && <circle className="dot you-dot" cx={x(reader)} cy={Y(v(reader))} r="5.5" />}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
        </>;
      }}
    </Plot>
  );
}

/** Other countries in one year: a dot each, moved sideways when they would cover one another, and a line to its name. */
function Peers({ list, x, Y, left, phone, title, bottom }: { list: { c: string; v: number }[]; x: number; Y: (v: number) => number; left: number; phone: boolean; title: string; bottom: number }) {
  const t = useT().f01, lang = useLang();
  const columns: number[][] = [];
  const place = (v: number) => {
    const y = Y(v);
    let k = columns.findIndex((ys) => ys.every((o) => Math.abs(o - y) >= 2 * R + .5));
    if (k < 0) k = columns.push([]) - 1;
    columns[k].push(y);
    return x + k * (2 * R + .5);
  };
  // Spain keeps its place on the line; the rest go around it.
  const spain = place(list.find((p) => p.c === "ES")!.v);
  const dots = list.map((p) => ({ ...p, x: p.c === "ES" ? spain : place(p.v), y: Y(p.v) }));
  const labels = spread(dots.map((d) => d.y), 20, 60, bottom - 8);
  return (
    <g className="peers">
      <text className="tick" x={left} y={Math.min(...labels) - 20}>{title}</text>
      {dots.map((d, i) => <path key={d.c} className="link" d={`M${d.x} ${d.y}L${left - 5} ${labels[i]}`} />)}
      {dots.map((d, i) => (
        <g key={d.c}>
          <circle className={`peer ${d.c}`} cx={d.x} cy={d.y} r={R} />
          <text className={d.c === "ES" ? "label" : "name"} x={left} y={labels[i] + 5}>{(phone && t.short[d.c]) || t.countries[d.c]} <tspan className="label">{num(d.v, lang, 2)}</tspan></text>
        </g>
      ))}
    </g>
  );
}
