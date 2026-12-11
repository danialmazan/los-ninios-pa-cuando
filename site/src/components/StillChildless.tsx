import { useEffect, useMemo, useRef } from "react";
import { useFigure, type F07 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { usePlayback } from "../lib/hooks";
import { fill } from "../lib/tokens";
import { readParam, useNumberParam, useReader, useYearParam } from "../lib/url";
import { Plot, YAxis, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, PlayButton, Waiting } from "./figure";

const ID = "sin-hijos-a-los-35", BORN = 1973, BASE = 1963, AGE = 35, OLDEST = 44;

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

function Body({ data }: { data: F07 }) {
  const all = useT(), t = all.f07, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1], young = data.first_age;
  const [age, setAge] = useNumberParam("edad", AGE, young, OLDEST);
  const [born, setBorn] = useYearParam("nacida", BORN, first, last);
  const { playing, toggle, stop } = usePlayback(young, OLDEST, age, setAge, 260);
  const [reader] = useReader();
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const seen = useRef(readParam(location.search, "nacida") ? mine : null);
  useEffect(() => { if (mine !== seen.current) { seen.current = mine; if (mine) setBorn(mine); } });

  const at = (y: number) => data.childless[y - first][age - young] as number | undefined;
  const kind = all.kind[data.kind[born - first]];
  const shown = born === BASE ? [born] : [born, BASE];
  const csv = () => [t.csv, ...data.year.flatMap((y, i) => data.childless[i].map((v, j) => [y, young + j, v, all.kind[data.kind[i]]]))];
  const table = () => [[t.age, ...shown.map((y) => t.born(y))], ...Array.from({ length: OLDEST - young + 1 }, (_, j) => [String(young + j), ...shown.map((y) => data.childless[y - first][j] ?? null)])];
  return (
    <>
      <div className="controls">
        <span className="year">{t.years(age)}</span>
        <PlayButton playing={playing} onClick={toggle} />
        <input type="range" min={young} max={OLDEST} value={age} aria-label={t.age} aria-valuetext={t.years(age)} onChange={(e) => { stop(); setAge(+e.target.value); }} />
      </div>
      <ul className="split readout">
        {shown.map((y, i) => {
          const v = at(y);
          return (
            <li key={y} className={i ? "base" : "p2"}><i aria-hidden="true" />
              <span>{i || born === BASE ? t.born(y) : <label className="select inline"><span>{t.bornIn}</span><select value={born} onChange={(e) => setBorn(+e.target.value)}>{data.year.map((o) => <option key={o}>{o}</option>)}</select></label>}</span>
              <b>{v === undefined ? "–" : num(v, lang, 0)}</b><em>{v === undefined ? t.notYet : t.of100}</em>
            </li>
          );
        })}
      </ul>
      <p className="axis-title">{t.axis}</p>
      <Curves data={data} age={age} born={born} />
      <p className="source"><strong>{kind}.</strong> {t.note} {all.source}: {t.source}</p>
      <ChartMenu file="sin-hijos-por-edad" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.axis, source: `${kind}. ${t.women} ${all.source}: ${t.source}`, section: ID,
          legend: shown.map((y, i) => ({ label: t.born(y), color: i ? "var(--muted)" : "var(--none)" })) }} />
    </>
  );
}

const LEFT = 34, TOP = 14, BOTTOM = 30;

function Curves({ data, age, born }: { data: F07; age: number; born: number }) {
  const t = useT().f07, lang = useLang();
  const first = data.year[0], young = data.first_age, n = OLDEST - young;
  const X = (a: number, W: number) => LEFT + 4 + ((a - young) / n) * (W - LEFT - 18);
  const row = (y: number) => data.childless[y - first].slice(0, n + 1);
  const text = (y: number) => `${t.born(y)}: ${row(y)[age - young] === undefined ? t.notYet : t.out(num(row(y)[age - young], lang, 0))}`;
  return (
    <Plot heights={[320, 420]} label={`${t.years(age)}. ${text(born)}. ${text(BASE)}.`}
      at={(x, W) => { const a = Math.round(young + ((x - LEFT - 4) / (W - LEFT - 18)) * n); return a >= young && a <= OLDEST ? a : null; }}
      tip={(a, W) => ({ x: X(a, W), content: <><b>{t.years(a)}</b>{[born, ...(born === BASE ? [] : [BASE])].map((y) => { const v = row(y)[a - young]; return <span key={y}>{t.born(y)}: {v === undefined ? "–" : t.out(num(v, lang, 0))}</span>; })}</> })}>
      {(W, H, hover) => <Lines {...{ data, age, born, W, H, hover }} x={(a) => X(a, W)} row={row} />}
    </Plot>
  );
}

function Lines({ data, age, born, W, H, hover, x, row }: { data: F07; age: number; born: number; W: number; H: number; hover: number | null; x: (a: number) => number; row: (y: number) => number[] }) {
  const first = data.year[0], young = data.first_age, lang = useLang();
  const Y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / 100);
  const line = (y: number) => path(row(y).map((v, j) => [x(young + j), Y(v)]));
  const ghosts = useMemo(() => data.year.map((y) => <path key={y} className="ghost" d={line(y)} />), [data, W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  const style = (y: number) => (data.kind[y - first] === "modelled" ? " modelled" : "");
  // Value labels at the chosen age: the higher line's goes above, the other's below.
  const points = [...new Set([BASE, born])].map((y) => ({ y, v: row(y)[age - young] as number | undefined })).filter((p) => p.v !== undefined) as { y: number; v: number }[];
  const top = Math.max(...points.map((p) => p.v));
  const right = x(age) > W - 60;
  return <>
    <YAxis ticks={[0, 25, 50, 75, 100]} y={Y} left={LEFT} width={W} />
    {ghosts}
    <path className="age-line" d={`M${x(age)} ${TOP}V${Y(0)}`} />
    {born !== BASE && <path className={`compare${style(BASE)}`} d={line(BASE)} />}
    <path className={`current none-line${style(born)}`} d={line(born)} />
    <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
    {[20, 25, 30, 35, 40].map((a) => <text key={a} className="tick" x={x(a)} y={H - 8} textAnchor="middle">{a}</text>)}
    {points.map(({ y, v }) => (
      <g key={y}>
        <circle className={`dot${y === born ? " none-dot" : " base-dot"}`} cx={x(age)} cy={Y(v)} r="5" />
        <text className={`label halo${y === born ? "" : " quiet"}`} x={x(age) + (v === top && !right ? 10 : -10)} y={Y(v) + (v === top ? -9 : 20)} textAnchor={v === top && !right ? "start" : "end"}>{y}: {num(v, lang, 0)}</text>
      </g>
    ))}
    {hover != null && hover !== age && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
  </>;
}
