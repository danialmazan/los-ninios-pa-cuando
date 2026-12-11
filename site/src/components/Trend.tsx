import { useFigure, type F01 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill, TOKENS } from "../lib/tokens";
import { useParam, useReader } from "../lib/url";
import { Plot, XYears, YAxis, band, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Callout, FigureHead, Fold, Waiting } from "./figure";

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
      <Fold title={t.howTitle} text={t.how} />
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
      <div className="axis-row">
        <p className="axis-title">{t.axis}</p>
        <button type="button" className="jump" onClick={() => setView(peers ? "espana" : "paises")}>{peers ? t.peersOff : t.peersOn}</button>
      </div>
      <Chart data={data} reader={mine} peers={peers} />
      {mine && <p className="yours">{t.yours(mine, tfr(mine))}</p>}
      <p className="source"><strong>{all.kind.observed}.</strong> {t.note(data.lower_quality_until + 1)} {t.covid(num(-data.covid_dip_pct, lang, 0))} {all.source}: {from}</p>
      <ChartMenu file="hijos-por-mujer" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.axis, source: `${all.kind.observed}. ${all.source}: ${from}`, section: ID }} />
    </>
  );
}

const LEFT = 30, TOP = 16, BOTTOM = 38, R = 4.5;
/** Room on the right for the other countries' dots. It's always there, so showing them doesn't move the line. */
const room = (W: number) => (W < 560 ? 48 : 56);

function Chart({ data, reader, peers }: { data: F01; reader: number | null; peers: boolean }) {
  const t = useT().f01, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1], std = data.lower_quality_until + 1;
  const v = (y: number) => data.tfr[y - first], two = (n: number) => num(n, lang, 2);
  const X = (y: number, W: number) => LEFT + ((y - first) / (last - first)) * (W - LEFT - room(W));
  const list = data.peers.code.map((c, i) => ({ c, v: data.peers.tfr[i] })).sort((a, b) => b.v - a.v);
  return (
    <Plot heights={[380, 450]} label={t.label(first, last, two(v(first)), two(v(last))) + (peers ? ` ${t.peersTitle(data.peers.year)}: ${list.map((p) => `${t.countries[p.c]}, ${two(p.v)}`).join("; ")}.` : "")}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT) / (W - LEFT - room(W))) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: <><b>{y}</b><span>{t.tip(two(v(y)))}</span><span>{t.births(num(data.births[y - first], lang))}</span></> })}>
      {(W, H, hover) => {
        const phone = W < 560, Y = (n: number) => TOP + (H - TOP - BOTTOM) * (1 - n / 4.4), x = (y: number) => X(y, W), end = x(last);
        const seg = (a: number, b: number) => data.year.filter((y) => y >= a && y <= b);
        const low = seg(TOKENS.below_replacement_since.value, last);
        const note = ([y, side]: (typeof NOTES)[number]) => {
          if (peers && (y === data.peers.year || (phone && y === 1998))) return null; // the names of the countries go there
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
          <YAxis ticks={[0, 1, 2, 3, 4]} y={Y} left={LEFT} width={W} />
          <path className="wash" d={band(low.map(x), low.map(() => Y(LOW)), low.map((y) => Y(v(y))))} />
          <path className="ref" d={`M${LEFT} ${Y(LOW)}H${W}`} />
          <text className="label quiet halo" x={LEFT + 4} y={Y(LOW) + 19}>{t.low(num(LOW, lang, 1))}</text>
          <path className="early" d={path(seg(first, std).map((y) => [x(y), Y(v(y))]))} />
          <path className="current" d={path(seg(std, last).map((y) => [x(y), Y(v(y))]))} />
          <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
          <XYears years={data.year.filter((y) => y % (phone ? 20 : 10) === 0)} x={x} y={Y(0) + 28} width={W} reader={reader} />
          {NOTES.map(note)}
          {peers && <Peers list={list} x={x(data.peers.year)} end={end} Y={Y} phone={phone} title={t.peersTitle(data.peers.year)} />}
          {reader && <circle className="dot you-dot" cx={x(reader)} cy={Y(v(reader))} r="5.5" />}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
        </>;
      }}
    </Plot>
  );
}

/** Other countries in one year. Each dot has its own lane to the right of Spain's line. From there a fine line goes
 *  up or down and then left to its name: the farther the name, the farther right the lane, so no line crosses another. */
function Peers({ list, x, end, Y, phone, title }: { list: { c: string; v: number }[]; x: number; end: number; Y: (v: number) => number; phone: boolean; title: string }) {
  const t = useT().f01, lang = useLang();
  const others = list.filter((p) => p.c !== "ES"), spain = list.find((p) => p.c === "ES")!, above = Math.ceil(others.length / 2) + 1;
  const lane = phone ? 9 : 10, gap = phone ? 17 : 20, left = x - 10;
  // Names above start over the dashed line; on a phone, higher, clear of the note for the last year at replacement level.
  const up = Y(LOW) - (phone ? 41 : 14), down = Y(spain.v) + (phone ? 23 : 27);
  const marks = [
    ...others.slice(0, above).map((p, i) => ({ ...p, x: end + 8 + (above - 1 - i) * lane, at: up - (above - 1 - i) * 20 })),
    { ...spain, x, at: down },
    ...others.slice(above).map((p, i, low) => ({ ...p, x: end + 8 + (above - low.length + i) * lane, at: down + (i + 1) * gap })),
  ];
  return (
    <g className="peers">
      <text className="tick halo" x={left} y={up - above * 20 - 1} textAnchor="end">{title}</text>
      {marks.map((m) => <path key={m.c} className="link" d={`M${m.x} ${Y(m.v)}V${m.at - 5}H${left + 5}`} />)}
      {marks.map((m) => (
        <g key={m.c}>
          <circle className={`peer ${m.c}`} cx={m.x} cy={Y(m.v)} r={R} />
          <text className={m.c === "ES" ? "label halo" : "name halo"} x={left} y={m.at} textAnchor="end">{t.countries[m.c]} <tspan className="label">{num(m.v, lang, 2)}</tspan></text>
        </g>
      ))}
    </g>
  );
}
