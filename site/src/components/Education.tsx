import { useFigure, type F08 } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { fill } from "../lib/tokens";
import { useReader } from "../lib/url";
import { Plot, clamp, halfWidth, path, spread } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, Hatch, useHatchId, Waiting } from "./figure";

const ID = "estudios";

/** F08: women without children by education, and how many women have each level. One column per group of birth years. */
export function Education() {
  const t = useT().f08;
  const { data, failed } = useFigure<F08>("f08");
  return (
    <article className="figure" id={ID} data-chart="f08">
      <FigureHead title={t.title} dek={t.dek} explains={[2]} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F08 }) {
  const all = useT(), t = all.f08, lang = useLang(), [reader] = useReader();
  const last = data.from.length - 1, years = (i: number) => `${data.from[i]}–${data.to[i]}`, whole = (v: number) => num(v, lang, 0);
  const { all: total, edu, scenario } = data.none;
  const csv = () => [t.csv, ...data.from.flatMap((_, i) => data.edu.map((_, e) => [years(i), t.levels[e], data.share[i][e], edu[i][e], data.ccf.edu[i][e], data.women[i][e], all.kind[data.kind[i]]]))];
  const table = () => [[t.born, ...t.levels.map((l) => `${all.sizes[0]}: ${l}`), ...t.levels], ...data.from.map((_, i) => [years(i), ...edu[i], ...data.share[i]])];
  const solid = data.kind.lastIndexOf("observed"), kind = t.kind(String(data.to[solid]), years(last));
  return (
    <>
      <Panels data={data} reader={reader} years={years} />
      <p className="note"><strong>{t.scenarioLabel}.</strong> {t.scenario(years(last), years(0), whole(total[last]), whole(total[0]), whole(scenario[last]))}</p>
      <p className="source"><strong>{all.tier.correlate}. {all.tier.component}.</strong> {kind} {t.note} {all.source}: {all.f05.source}</p>
      <ChartMenu file="estudios" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: `${t.axis}: ${years(0)} → ${years(last)}`, source: `${all.tier.correlate}. ${all.tier.component}. ${kind} ${all.source}: ${all.f05.source}`, section: ID }} />
    </>
  );
}

const LEFT = 30, TOP = 34, LINES = 210, GAP = 108, COLS = 200, HIGH = 30;

function Panels({ data, reader, years }: { data: F08; reader: number | null; years: (i: number) => string }) {
  const all = useT(), t = all.f08, lang = useLang(), id = useHatchId();
  const n = data.from.length, last = n - 1, { edu } = data.none, whole = (v: number) => num(v, lang, 0);
  const H = TOP + LINES + GAP + COLS + 62, right = (W: number) => (W < 560 ? 96 : 130), step = (W: number) => (W - LEFT - right(W)) / n;
  const mine = reader ? data.from.findIndex((y, i) => reader >= y && reader <= data.to[i]) : -1;
  return (
    <Plot heights={[H, H]} label={`${t.top}. ${t.levels.map((l, e) => t.label(years(0), whole(edu[0][e]), years(last), whole(edu[last][e]), l)).join(" ")} ${t.bottom}. ${[0, last].map((i) => `${t.born} ${years(i)}: ${t.levels.map((l, e) => `${l}, ${whole(data.share[i][e])}`).join("; ")}`).join(". ")}.`}
      at={(x, W) => { const i = Math.floor((x - LEFT) / step(W)); return i >= 0 && i < n ? i : null; }}
      tip={(i, W) => ({ x: LEFT + (i + .5) * step(W), content: <><b>{t.born} {years(i)}</b>{[2, 1, 0].map((e) => <span key={e}>{t.short[e]}: {t.tipNone(whole(edu[i][e]))}; {t.tipShare(pct(data.share[i][e], lang, 0))}</span>)}</> })}>
      {(W, _, hover) => {
        const w = step(W), X = (i: number) => LEFT + (i + .5) * w, end = W - right(W), y0 = TOP + LINES, Y = (v: number) => y0 - (LINES * v) / HIGH;
        const c0 = y0 + GAP, C = (v: number) => c0 + COLS - (COLS * v) / 100, bar = Math.min(84, w - 6), model = data.kind.map((k) => k === "modelled");
        const names = spread([0, 1, 2].map((e) => Y(edu[last][e])), 20);
        // Each group of birth years, on two lines where the columns are narrow; the reader's own is in green.
        const narrow = w < 80;
        const groups = (y: number) => data.from.map((from, i) => (
          <text key={i} className={i === mine ? "tick you" : "tick"} textAnchor="middle">{narrow
            ? <><tspan x={X(i)} y={y}>{from}</tspan><tspan x={X(i)} y={y + 15}>–{data.to[i] % 100}</tspan></> : <tspan x={X(i)} y={y}>{years(i)}</tspan>}</text>
        ));
        const own = mine >= 0 ? all.mine(reader!) : "";
        return <>
          <defs><Hatch id={id} /></defs>
          {hover != null && <rect className="wash" x={LEFT + hover * w} y={TOP - 8} width={w} height={c0 + COLS - TOP + 8} />}
          <text className="label" x="0" y="14">{t.top}</text>
          {[0, 10, 20, 30].map((v) => <g key={v}><path className={v ? "grid" : "zero"} d={`M${LEFT} ${Y(v)}H${end}`} /><text className="tick" x={LEFT - 7} y={Y(v) + 4} textAnchor="end">{v}</text></g>)}
          {[0, 1, 2].map((e) => {
            const pts = edu.map((r, i) => [X(i), Y(r[e])] as const), solid = model.indexOf(true);
            return (
              <g key={e}>
                <path className={`level edu${e}`} d={path(pts.slice(0, solid))} /><path className={`level modelled edu${e}`} d={path(pts.slice(solid - 1))} />
                {pts.map(([x, y], i) => <circle key={i} className={`level-dot edu${e}`} cx={x} cy={y} r="4.5" />)}
                <text className="label halo" x={X(0)} y={Y(edu[0][e]) + (e === 0 ? 22 : -10)} textAnchor="middle">{whole(edu[0][e])}</text>
                <text className="name" x={X(last) + 12} y={names[e] + 5}><tspan className="label">{whole(edu[last][e])}</tspan> {t.short[e]}</text>
              </g>
            );
          })}
          {groups(y0 + 20)}
          <text className="label" x="0" y={c0 - 14}>{t.bottom}</text>
          {data.share.map((row, i) => {
            let from = 0;
            return row.map((v, e) => {
              const a = from; from += v;
              const y = C(from) + (e < 2 ? 1 : 0), h = C(a) - y - (e ? 1 : 0), x = X(i) - bar / 2;
              return (
                <g key={`${i}-${e}`}>
                  <rect className={`edu${e}`} x={x} y={y} width={bar} height={h} />{model[i] && <rect x={x} y={y} width={bar} height={h} fill={`url(#${id})`} />}
                  {h > 17 && <text className={`label on-edu${e}`} x={X(i)} y={y + h / 2 + 5} textAnchor="middle">{whole(v)}</text>}
                  {i === last && <text className="name" x={X(last) + bar / 2 + 8} y={y + h / 2 + 5}>{t.short[e]}</text>}
                </g>
              );
            });
          })}
          {groups(c0 + COLS + 20)}
          {own && <text className="label you" x={clamp(X(mine), halfWidth(own, 8.2), W - halfWidth(own, 8.2))} y={c0 + COLS + (narrow ? 56 : 42)} textAnchor="middle">{own}</text>}
        </>;
      }}
    </Plot>
  );
}
