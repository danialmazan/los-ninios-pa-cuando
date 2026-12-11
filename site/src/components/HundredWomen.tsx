import { memo, useCallback, useEffect, useMemo, useRef } from "react";
import { useFigure, type F05, type Sizes } from "../data";
import { useLang, useT } from "../i18n";
import { useWidth, usePlayback } from "../lib/hooks";
import { fill } from "../lib/tokens";
import { readParam, useReader, useYearParam } from "../lib/url";
import { XYears } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, Hatch, PlayButton, useHatchId, Waiting } from "./figure";

const ID = "cien-mujeres", FROM = 1940, TO = 1973;
/** 1973 is the last birth year with data. Family sizes are drawn from the largest to none. */
const DOWN = [3, 2, 1, 0] as const;

/** F05: one hundred women by birth year, as pages of the family register. */
export function HundredWomen() {
  const t = useT().f05;
  const { data, failed } = useFigure<F05>("f05");
  const head = <FigureHead title={t.title} dek={t.dek} explains={[1, 2]} />;
  return (
    <article className="figure" id={ID} data-chart="f05">
      {data ? <Women data={data} head={head} /> : <>{head}<Waiting failed={failed} /></>}
    </article>
  );
}

function Women({ data, head }: { data: F05; head: React.ReactNode }) {
  const all = useT(), t = all.f05, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1];
  const [reader] = useReader();
  const mine = reader && reader <= last ? reader : null;
  const [born, setBorn] = useYearParam("nacidas", FROM, first, last);
  const { playing, toggle, stop } = usePlayback(first, last, born, setBorn, 170);

  // Go to the reader's birth year when they type it (or arrive with it and no other year in the link).
  const seen = useRef(readParam(location.search, "nacidas") ? mine : null);
  useEffect(() => { if (mine !== seen.current) { seen.current = mine; if (mine) { stop(); setBorn(mine); } } });

  const i = born - first, women = data.women[i], modelled = data.kind[i] === "modelled";
  const jump = (y: number) => { stop(); setBorn(y); };
  const summary = t.summary(born, women.map((n, k) => `${n} ${all.sizesIn[k]}`).join(", "));
  const state = modelled ? t.modelled : t.census(data.source[i] === "census_1991" ? 1991 : 2011);
  const hatched = [data.year[data.kind.indexOf("modelled")], last] as const;

  const csv = () => [t.csv, ...data.year.map((y, k) => [y, ...data.share[k], data.ccf[k], all.kind[data.kind[k]], data.source[k]])];
  const table = () => [[t.csv[0], ...all.sizes, t.csv[6]], ...data.year.map((y, k) => [String(y), ...data.women[k], all.kind[data.kind[k]]])];
  const kind = all.kind[data.kind[i]];
  return (
    <>
      <div className="hundred">
        {head}
        <div className="pick">
          <p className="born-in"><span>{t.born}</span> <span className="year">{born}</span></p>
          <div className="buttons">
            <PlayButton playing={playing} onClick={toggle} />
            {[FROM, TO].map((y) => <button key={y} type="button" className="jump" aria-pressed={born === y} onClick={() => jump(y)}>{y}</button>)}
            {mine && mine !== FROM && mine !== TO && <button type="button" className="jump mine" aria-pressed={born === mine} onClick={() => jump(mine)}>{all.mine(mine)}</button>}
          </div>
        </div>
        <div className="pages"><Pages women={women} modelled={modelled} label={summary} /></div>
        <div className="counts">
          <p className="soft">{t.had}</p>
          <ul className="tally">{DOWN.map((k) => <li key={k}><b><svg viewBox="0 0 26 33" aria-hidden="true"><Page k={k} /></svg>{women[k]}</b><span className="tally-name">{all.sizes[k]}</span></li>)}</ul>
          <p className="state"><strong>{kind}.</strong> {state}</p>
        </div>
      </div>
      <Timeline data={data} born={born} reader={reader} summary={summary} onChange={jump} />
      <ul className="keys">
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><path d="M10 0v14" className="seam" /></svg>{t.change(data.source_changes[0])}</li>
        <li><HatchKey />{t.hatched(...hatched)}</li>
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><rect x=".5" y=".5" width="19" height="13" className="blank" /></svg>{t.pending(data.pending.from, data.pending.to)}</li>
      </ul>
      <details className="why"><summary>{t.why}</summary>{t.because.map((p) => <p key={p}>{p}</p>)}</details>
      <p className="source">{t.note} {all.source}: {t.source}</p>
      <ChartMenu file="cien-mujeres" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: `${t.born} ${born}. ${kind}.`, source: `${t.note} ${all.source}: ${t.source}`, section: ID,
          legend: DOWN.map((k) => ({ label: `${all.sizes[k]}: ${women[k]}`, color: `var(--k${k})` })) }} />
    </>
  );
}

function HatchKey() {
  const id = useHatchId();
  return <svg viewBox="0 0 20 14" aria-hidden="true"><defs><Hatch id={id} /></defs><rect width="20" height="14" style={{ fill: "var(--k2)" }} /><rect width="20" height="14" fill={`url(#${id})`} /></svg>;
}

/** One woman: a register page with a line filled in for each child, up to three. */
const Page = memo(function Page({ k, x = 0, y = 0, hatch }: { k: number; x?: number; y?: number; hatch?: string }) {
  return (
    <g className={`page k${k}${hatch ? " modelled" : ""}`} transform={`translate(${x} ${y})`}>
      <rect className="paper" x=".7" y=".7" width="24.6" height="31.6" rx="1.6" />
      {hatch && k > 0 && <rect x=".7" y=".7" width="24.6" height="31.6" rx="1.6" fill={`url(#${hatch})`} />}
      {[9, 16.5, 24].map((v, i) => <path key={v} className={i < k ? "line filled" : "line"} d={`M5.5 ${v}h15`} />)}
    </g>
  );
});

function Pages({ women, modelled, label }: { women: Sizes; modelled: boolean; label: string }) {
  const id = useHatchId();
  const list = DOWN.flatMap((k) => Array<number>(women[k]).fill(k));
  return (
    <svg className="chart-svg" viewBox="0 0 305 376" role="img" aria-label={label}>
      <defs><Hatch id={id} size={4.4} stripe={.9} paper="var(--panel)" /></defs>
      {list.map((k, i) => <Page key={i} k={k} x={(i % 10) * 31} y={Math.floor(i / 10) * 38} hatch={modelled ? id : undefined} />)}
    </svg>
  );
}

const TOP = 24, HEIGHT = 168;

/** Family sizes for every birth year. Drag, tap or use the arrow keys to choose one. */
function Timeline({ data, born, reader, summary, onChange }: { data: F05; born: number; reader: number | null; summary: string; onChange: (y: number) => void }) {
  const all = useT(), id = useHatchId();
  const [box, W] = useWidth<HTMLDivElement>();
  const first = data.year[0], last = data.year[data.year.length - 1], { from, to } = data.pending;
  const w = W / (to - first + 1), X = useCallback((y: number) => (y - first) * w, [first, w]);
  const pick = (e: React.PointerEvent | React.MouseEvent) => {
    const b = box.current!.getBoundingClientRect();
    onChange(Math.min(last, Math.max(first, Math.floor(first + ((e.clientX - b.left) / b.width) * (to - first + 1)))));
  };
  // One block per source, so each change of source stays visible.
  const areas = useMemo(() => {
    const Y = (v: number) => TOP + HEIGHT * (1 - v / 100);
    const starts = [first, ...data.source_changes], ends = [...data.source_changes, last + 1];
    return starts.flatMap((s, b) => {
      const n = ends[b] - s, x0 = X(s) + 1, x1 = X(ends[b]) - 1;
      return [0, 1, 2, 3].map((k) => {
        const pts = Array.from({ length: n }, (_, i) => {
          const sh = data.share[s - first + i], lo = sh.slice(0, k).reduce((p, c) => p + c, 0);
          return [x0 + ((x1 - x0) * i) / (n - 1), Y(k === 3 ? 100 : lo + sh[k]) + (k < 3 ? 1 : 0), Y(lo) - (k ? 1 : 0)];
        });
        const d = `M${pts.map(([x, hi]) => `${x.toFixed(1)} ${hi.toFixed(1)}`).join("L")}L${pts.reverse().map(([x, , lo]) => `${x.toFixed(1)} ${lo.toFixed(1)}`).join("L")}Z`;
        return <g key={`${s}-${k}`}><path d={d} style={{ fill: `var(--k${k})` }} />{data.kind[s - first] === "modelled" && <path d={d} fill={`url(#${id})`} />}</g>;
      });
    });
  }, [data, first, last, X, id]);
  // Names inside the bands, centred on the average of the years they cover.
  const span = Math.max(1, Math.ceil(95 / (w || 1)));
  const mean = [0, 1, 2, 3].map((k) => data.share.slice(2, 2 + span).reduce((p, r) => p + r[k], 0) / span);
  return (
    <div className="timeline" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); if (e.pointerType === "mouse") pick(e); }}
      onPointerMove={(e) => { if (e.buttons && e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }} onClick={pick}>
      <input className="vh" type="range" min={first} max={last} value={born} aria-label={all.f05.born} aria-valuetext={summary} onChange={(e) => onChange(+e.target.value)} onClick={(e) => e.stopPropagation()} />
      <div ref={box}>
        {W > 0 && (
          <svg viewBox={`0 0 ${W} ${HEIGHT + TOP + 34}`} width={W} height={HEIGHT + TOP + 34} aria-hidden="true">
            <defs><Hatch id={id} /></defs>
            {areas}
            {mean.map((v, k) => <text key={k} className={`band k${k}`} x={X(first + 2)} y={TOP + HEIGHT * (1 - (mean.slice(0, k).reduce((p, c) => p + c, 0) + v / 2) / 100) + 5}>{all.sizes[k]}</text>)}
            <rect className="blank" x={X(from) + 2} y={TOP + 0.5} width={Math.max(0, w * (to - from + 1) - 3)} height={HEIGHT - 1} />
            <path className="seam" d={`M${X(data.source_changes[0])} ${TOP - 5}V${TOP + HEIGHT + 6}`} />
            <XYears years={data.year.filter((y) => y % 10 === 0)} x={(y) => X(y) + w / 2} y={TOP + HEIGHT + 28} width={W} reader={reader && reader <= to ? reader : null} />
            <g transform={`translate(${X(born)} 0)`} className="head">
              <rect className="edge" x="-2.5" y={TOP - 2.5} width={w + 5} height={HEIGHT + 5} /><rect x="-1.5" y={TOP - 2} width={w + 3} height={HEIGHT + 4} />
              <text className="label" x={w / 2} y={TOP - 9} textAnchor="middle">{born}</text>
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}
