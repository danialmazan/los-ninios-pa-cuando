import { useFigure, type F11 } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { fill } from "../lib/tokens";
import { Plot, YAxis, halfWidth, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, Waiting } from "./figure";

const ID = "cheque-bebe";

/** F11: conceptions per month around the baby cheque, with the published size of its effect. */
export function BabyCheque() {
  const t = useT().f11;
  const { data, failed } = useFigure<F11>("f11");
  return (
    <article className="figure" id={ID} data-chart="f11">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F11 }) {
  const all = useT(), t = all.f11, lang = useLang();
  const when = (i: number) => [data.from + Math.floor(i / 12), i % 12] as const;
  const csv = () => [t.csv, ...data.conceptions.map((v, i) => { const [y, m] = when(i); return [y, m + 1, v]; })];
  const table = () => [t.csv, ...data.conceptions.map((v, i) => { const [y, m] = when(i); return [String(y), t.months[m], v]; })];
  return (
    <>
      <p className="axis-title">{t.axis}</p>
      <Chart data={data} />
      <p className="source"><strong>{all.tier.cause}.</strong> {t.note} {all.source}: {t.source}</p>
      <ChartMenu file="cheque-bebe" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.axis, source: `${all.tier.cause}. ${t.note} ${all.source}: ${t.source}`, section: ID }} />
    </>
  );
}

const LEFT = 52, TOP = 66, BOTTOM = 30, LOW = 32000, HIGH = 48000;

function Chart({ data }: { data: F11 }) {
  const all = useT(), t = all.f11, lang = useLang(), v = data.conceptions, n = v.length;
  const at = ([y, m]: [number, number]) => (y - data.from) * 12 + m - 1, start = at(data.start), end = at(data.end);
  const X = (i: number, W: number) => LEFT + ((i + .5) / n) * (W - LEFT - 4);
  const name = (i: number) => t.month(t.months[i % 12], data.from + Math.floor(i / 12));
  const signed = (p: number) => `${p > 0 ? "+" : "−"}${pct(Math.abs(p), lang, 0)}`;
  return (
    <Plot heights={[380, 450]} label={`${t.label(name(start), name(end - 1))} ${signed(data.effect.introduction)}, ${signed(data.effect.cancellation)}: ${data.study.replace(" & ", all.and)}.`}
      at={(x, W) => { const i = Math.floor(((x - LEFT) / (W - LEFT - 4)) * n); return i >= 0 && i < n ? i : null; }}
      tip={(i, W) => ({ x: X(i, W), content: <><b>{name(i)}</b><span>{t.tip(num(Math.round(v[i] / 100) * 100, lang))}</span></> })}>
      {(W, H, hover) => {
        const Y = (c: number) => TOP + (H - TOP - BOTTOM) * (1 - (c - LOW) / (HIGH - LOW)), edge = (i: number) => X(i, W) - (W - LEFT - 4) / n / 2, a = edge(start), b = edge(end);
        const bottom = H - BOTTOM, years = Array.from({ length: n / 12 }, (_, i) => data.from + i), phone = W < 560;
        // The two dates are named above the chart, and the two effects just below, where the line never reaches.
        const last = Math.min(b, W - 2 * Math.max(...t.end.map((s) => halfWidth(s)))), dates = [{ x: a - 10, lines: t.start, anchor: "end" }, { x: last, lines: t.end, anchor: "start" }] as const;
        return <>
          <YAxis ticks={[35000, 40000, 45000]} y={Y} left={LEFT} width={W} format={(c) => num(c, lang)} />
          <rect className="wash" x={a} y={TOP - 14} width={b - a} height={bottom - TOP + 14} />
          <path className="grid" d={`M${LEFT} ${bottom}H${W}`} />
          <path className="current thin" d={path(v.map((c, i) => [X(i, W), Y(c)]))} />
          {[a, b].map((x) => <path key={x} className="seam" d={`M${x} ${TOP - 14}V${bottom}`} />)}
          {dates.map(({ x, lines, anchor }) => <text key={anchor} className="name" textAnchor={anchor}>{lines.map((s, k) => <tspan key={s} x={x} y={TOP - 42 + k * 18}>{s}</tspan>)}</text>)}
          {([[a, data.effect.introduction], [b, data.effect.cancellation]] as const).map(([x, effect]) => (
            <g key={x}><text className="label big" x={x + 7} y={TOP + 12}>{signed(effect)}</text><text className="tick" x={x + 7} y={TOP + 30}>{t.effect}</text></g>
          ))}
          {years.filter((_, i) => !phone || i % 2 === 0).map((y) => <text key={y} className="tick" x={edge((y - data.from) * 12) + (W - LEFT) / years.length / 2} y={H - 8} textAnchor="middle">{y}</text>)}
          {hover != null && <path className="cross" d={`M${X(hover, W)} ${TOP}V${bottom}`} />}
        </>;
      }}
    </Plot>
  );
}
