import { useMemo } from "react";
import { useFigure, type F07 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { usePlayback } from "../lib/hooks";
import { fill } from "../lib/tokens";
import { useNumberParam, useReader } from "../lib/url";
import { Plot, YAxis, path, spread } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, PlayButton, Waiting } from "./figure";

const ID = "sin-hijos-a-los-35", AGE = 35;

/** F07: women with no children yet at each age, by birth year. */
export function StillChildless() {
  const t = useT().f07;
  const { data, failed } = useFigure<F07>("f07");
  return (
    <article className="figure" id={ID} data-chart="f07">
      <FigureHead title={t.title} dek={t.dek} explains={[0, 2]} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

/** A birth year on the chart: the youngest and the oldest with data at 35, and the reader's own. */
interface Line { year: number; name: string; style: "new" | "old" | "mine"; color: string }

function Body({ data }: { data: F07 }) {
  const all = useT(), t = all.f07, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1], young = data.first_age;
  const oldest = young + Math.max(...data.childless.map((r) => r.length)) - 1;
  const [age, setAge] = useNumberParam("edad", AGE, young, oldest);
  const { playing, toggle, stop } = usePlayback(young, oldest, age, setAge, 260);
  const [reader] = useReader();
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const at = (y: number, a: number) => data.childless[y - first][a - young] as number | undefined;
  const reached = data.year.filter((y) => at(y, AGE) !== undefined), newest = reached[reached.length - 1], eldest = reached[0];
  const name = (y: number) => (y === mine ? all.mine(y) : String(y));
  const lines: Line[] = [
    { year: newest, name: name(newest), style: "new", color: "var(--none)" }, { year: eldest, name: name(eldest), style: "old", color: "var(--muted)" },
    ...(mine && mine !== newest && mine !== eldest ? [{ year: mine, name: name(mine), style: "mine" as const, color: "var(--you)" }] : []),
  ];
  const kind = all.kind[data.kind];
  const csv = () => [t.csv, ...data.year.flatMap((y, i) => data.childless[i].map((v, j) => [y, young + j, v, kind]))];
  const table = () => [[t.age, ...lines.map((l) => t.born(l.name))], ...Array.from({ length: oldest - young + 1 }, (_, j) => [String(young + j), ...lines.map((l) => at(l.year, young + j) ?? null)])];
  return (
    <>
      <div className="controls">
        <span className="year">{t.years(age)}</span>
        <PlayButton playing={playing} onClick={toggle} />
        <input type="range" min={young} max={oldest} value={age} aria-label={t.age} aria-valuetext={t.years(age)} onChange={(e) => { stop(); setAge(+e.target.value); }} />
      </div>
      <ul className="tally">
        {lines.map((l) => {
          const v = at(l.year, age);
          return <li key={l.year}><span className="tally-name"><i style={{ background: l.color }} aria-hidden="true" />{t.born(l.name)}</span><b>{v === undefined ? "–" : num(v, lang, 0)}</b><em>{v === undefined ? t.notYet : t.of100}</em></li>;
        })}
      </ul>
      <p className="axis-title">{t.axis}</p>
      <Chart {...{ data, age, oldest, lines, at }} />
      <p className="source"><strong>{kind}.</strong> {t.note(first, last)} {all.source}: {t.source}</p>
      <ChartMenu file="sin-hijos-por-edad" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.axis, source: `${kind}. ${t.women} ${all.source}: ${t.source}`, section: ID,
          legend: lines.map((l) => ({ label: t.born(l.name), color: l.color })) }} />
    </>
  );
}

const LEFT = 34, TOP = 14, BOTTOM = 30;
const CLASS = { new: "current none-line modelled", old: "compare modelled", mine: "current mine modelled" };

function Chart({ data, age, oldest, lines, at }: { data: F07; age: number; oldest: number; lines: Line[]; at: (y: number, a: number) => number | undefined }) {
  const t = useT().f07, lang = useLang(), young = data.first_age, n = oldest - young;
  const X = (a: number, W: number) => LEFT + 4 + ((a - young) / n) * (W - LEFT - 18);
  const out = (v: number | undefined) => (v === undefined ? "–" : t.out(num(v, lang, 0)));
  return (
    <Plot heights={[330, 430]} label={`${t.years(age)}. ${lines.map((l) => { const v = at(l.year, age); return `${t.born(l.name)}: ${v === undefined ? t.notYet : out(v)}`; }).join(". ")}.`}
      at={(x, W) => { const a = Math.round(young + ((x - LEFT - 4) / (W - LEFT - 18)) * n); return a >= young && a <= oldest ? a : null; }}
      tip={(a, W) => ({ x: X(a, W), content: <><b>{t.years(a)}</b>{lines.map((l) => <span key={l.year}>{t.born(l.name)}: {out(at(l.year, a))}</span>)}</> })}>
      {(W, H, hover) => <Curves {...{ data, age, lines, at, W, H, hover }} x={(a) => X(a, W)} />}
    </Plot>
  );
}

function Curves({ data, age, lines, at, W, H, hover, x }: { data: F07; age: number; lines: Line[]; at: (y: number, a: number) => number | undefined; W: number; H: number; hover: number | null; x: (a: number) => number }) {
  const first = data.year[0], young = data.first_age, lang = useLang();
  const Y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / 100);
  const line = (y: number) => path(data.childless[y - first].map((v, j) => [x(young + j), Y(v)]));
  const ghosts = useMemo(() => data.year.map((y) => <path key={y} className="ghost" d={line(y)} />), [data, W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  // Value labels beside the chosen age, moved apart when the lines are close.
  const points = lines.map((l) => ({ ...l, v: at(l.year, age) })).filter((p): p is Line & { v: number } => p.v !== undefined);
  const labels = spread(points.map((p) => Y(p.v) - 6), 21, TOP + 12, H - BOTTOM - 8), right = x(age) > W - 130;
  return <>
    <YAxis ticks={[0, 25, 50, 75, 100]} y={Y} left={LEFT} width={W} />
    {ghosts}
    <path className="age-line" d={`M${x(age)} ${TOP}V${Y(0)}`} />
    {[...lines].sort((a, b) => +(a.style === "new") - +(b.style === "new")).map((l) => <path key={l.year} className={CLASS[l.style]} d={line(l.year)} />)}
    <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
    {[20, 25, 30, 35, 40, 45].map((a) => <text key={a} className="tick" x={x(a)} y={H - 8} textAnchor="middle">{a}</text>)}
    {points.map((p, i) => (
      <g key={p.year}>
        <circle className="dot" cx={x(age)} cy={Y(p.v)} r="5" style={{ fill: p.color }} />
        <text className={`label halo${p.style === "mine" ? " you" : p.style === "old" ? " quiet" : ""}`} x={x(age) + (right ? -11 : 11)} y={labels[i] + 5} textAnchor={right ? "end" : "start"}>{p.name}: {num(p.v, lang, 0)}</text>
      </g>
    ))}
    {hover != null && hover !== age && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
  </>;
}
