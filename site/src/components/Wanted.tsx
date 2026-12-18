import { useFigure, type F10 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam } from "../lib/url";
import { Plot, clamp, halfWidth, spread, wrap } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Hatch, useHatchId, Waiting } from "./figure";

const ID = "hijos-deseados";
const VIEWS = ["encuestas", "cambios"] as const;
type View = (typeof VIEWS)[number];
const parseView = (v: string) => ((VIEWS as readonly string[]).includes(v) ? (v as View) : null);

/** F10: how many children women aged 40 to 49 want and have in each survey, and the reasons they give for the gap. */
export function Wanted() {
  const t = useT().f10;
  const { data, failed } = useFigure<F10>("f10");
  return (
    <article className="figure" id={ID} data-chart="f10">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

/** Children wanted or had: none to three or more, out of 100 women, and the average. In the changes view, the difference from the survey before. */
interface Side { sizes: number[]; mean: number }
/** A survey, or the step from one survey to the next: wanted first, then had. */
export interface Group { name: string; sides: [Side, Side]; gap: number; modelled: boolean }

export function groupsOf({ year, kind, wanted, have, gap }: F10, view: View, from: (a: number, b: number) => string): Group[] {
  const modelled = (i: number) => kind[i] === "modelled";
  if (view === "encuestas") return year.map((y, i) => ({ name: String(y), sides: [{ sizes: wanted.sizes[i], mean: wanted.mean[i] }, { sizes: have.sizes[i], mean: have.mean[i] }], gap: gap[i], modelled: modelled(i) }));
  const step = (f: F10["have"], i: number): Side => ({ sizes: f.sizes[i].map((v, k) => v - f.sizes[i - 1][k]), mean: f.mean[i] - f.mean[i - 1] });
  return year.slice(1).map((y, j) => ({ name: from(year[j], y), sides: [step(wanted, j + 1), step(have, j + 1)], gap: gap[j + 1] - gap[j], modelled: modelled(j) || modelled(j + 1) }));
}

function Body({ data }: { data: F10 }) {
  const all = useT(), t = all.f10, lang = useLang();
  const [view, setView] = useParam<View>("deseo", "encuestas", parseView);
  const groups = groupsOf(data, view, t.from), kind = all.kind[groups.some((g) => g.modelled) ? "modelled" : "observed"];
  const note = view === "encuestas" ? t.notes.encuestas : t.notes.cambios(...(data.margin.map((v) => num(v, lang, 0)) as [string, string]));
  const head = [t.csv.survey, t.csv.what, ...all.sizes.map((s) => `${s.toLowerCase()} (${t.csv.unit[view]})`), t.csv.mean, t.csv.kind];
  const rows = (size: (v: number) => string | number, mean: (v: number) => string | number) => () =>
    [head, ...groups.flatMap((g) => g.sides.map((s, i) => [g.name, i ? t.have : t.want, ...s.sizes.map(size), mean(s.mean), all.kind[g.modelled ? "modelled" : "observed"]]))];
  const sign = (v: number, digits: number) => `${view === "cambios" && v > 0 ? "+" : ""}${num(v, lang, digits)}`;
  return (
    <>
      <Choice label={all.show} value={view} options={VIEWS.map((id) => ({ id, label: t.views[id] }))} onChange={setView} />
      <p className="axis-title">{t.axis[view]}</p>
      <Pairs groups={groups} view={view} />
      <p className="source"><strong>{kind}.</strong> {note} {all.source}: {t.source}</p>
      <ChartMenu file={`hijos-deseados-${view}`} csv={rows((v) => +v.toFixed(1), (v) => +v.toFixed(2))} table={rows((v) => sign(v, 1), (v) => sign(v, 2))}
        meta={{ title: fill(t.title, lang), subtitle: t.axis[view], source: `${kind}. ${all.source}: ${t.source}`, section: ID }} />
      <Why data={data} />
    </>
  );
}

/** Where each block starts and ends: gains stack upwards from zero and losses downwards, "none" always next to it. */
export function stack(sizes: number[]) {
  let up = 0, down = 0;
  return sizes.map((v) => { const from = v < 0 ? down : up; if (v < 0) down += v; else up += v; return { v, from, to: from + v }; });
}

const TOP = 46, UPPER = 290, NAMES = TOP + UPPER + 22, TITLES = NAMES + 25, LOWER_TITLE = TITLES + 46, LOW = LOWER_TITLE + 30, LOWER = 130, HEIGHT = LOW + LOWER + 30;

/** Two bars for each survey, children wanted and had, over the two averages and the gap between them. */
function Pairs({ groups, view }: { groups: Group[]; view: View }) {
  const all = useT(), t = all.f10, lang = useLang(), id = useHatchId(), change = view === "cambios";
  const sign = (v: number, digits: number) => `${change && v > 0 ? "+" : ""}${num(v, lang, digits)}`;
  /** Whole numbers, except for changes too small to show in one. */
  const size = (v: number) => sign(v, Math.round(v) === 0 && v !== 0 ? 1 : 0);
  const names = [t.want, t.have], sides = groups.flatMap((g) => g.sides), sum = (s: Side, up: boolean) => s.sizes.filter((v) => v > 0 === up).reduce((a, b) => a + b, 0);
  const max = change ? Math.max(...sides.map((s) => sum(s, true))) : 100, min = change ? Math.min(...sides.map((s) => sum(s, false))) : 0;
  const Y = (v: number) => TOP + ((max - v) / (max - min)) * UPPER;
  const means = sides.map((s) => s.mean), hi = change ? Math.max(0, ...means) : Math.max(...means), lo = change ? Math.min(0, ...means) : Math.min(...means);
  const M = (v: number) => LOW + ((hi - v) / (hi - lo)) * LOWER;
  const text = (s: Side, i: number) => `${names[i]}: ${s.sizes.map((v, k) => `${all.sizes[k].toLowerCase()}, ${size(v)}`).join("; ")}; ${t.mean(sign(s.mean, 2))}.`;
  return (
    <Plot heights={[HEIGHT, HEIGHT]} label={groups.map((g) => `${g.name}. ${g.sides.map(text).join(" ")} ${t.difference}: ${sign(g.gap, 2)}.`).join(" ")}
      at={(x, W) => clamp(Math.floor((x / W) * groups.length), 0, groups.length - 1)}
      tip={(i, W) => ({ x: ((i + .5) * W) / groups.length, y: TOP, content: <><b>{groups[i].name}</b>{all.sizes.map((s, k) => <span key={s}>{s}: {names.map((n, j) => `${n.toLowerCase()} ${sign(groups[i].sides[j].sizes[k], 1)}`).join(", ")}</span>)}<span>{t.difference}: {sign(groups[i].gap, 2)}</span></> })}>
      {(W) => {
        const phone = W < 560, each = W / groups.length, space = phone ? 6 : 4, bar = Math.min(phone && change ? 44 : 92, (each - space - (phone ? 12 : 22)) / 2);
        const chip = (s: string) => 2 * halfWidth(s) + 14;
        return <>
          <defs><Hatch id={id} /></defs>
          {all.sizes.map((name, k) => {
            const x = all.sizes.slice(0, k).reduce((p, s) => p + chip(s) + 6, 0);
            return <g key={name} className={`k${k}`}><rect className="size" x={x} y="2" width={chip(name)} height="22" rx="2" /><text className="band" x={x + chip(name) / 2} y="18" textAnchor="middle">{name}</text></g>;
          })}
          {change && <><path className="zero" d={`M0 ${Y(0)}H${W}`} /><path className="zero" d={`M0 ${M(0)}H${W}`} /></>}
          {groups.map((g, i) => {
            const mid = (i + .5) * each, left = [mid - bar - space / 2, mid + space / 2];
            return (
              <g key={g.name} className="group">
                {g.sides.map((s, j) => <Bar key={j} side={s} x={left[j]} width={bar} Y={Y} size={size} hatch={g.modelled ? id : null} out={j ? 1 : -1} />)}
                {names.map((n, j) => <text key={n} className={phone ? "name small" : "name"} x={left[j] + bar / 2} y={NAMES} textAnchor="middle">{n}</text>)}
                <text className="label" x={mid} y={TITLES} textAnchor="middle">{g.name}</text>
                {change ? g.sides.map((s, j) => {
                  const x = left[j] + bar / 2;
                  return <g key={j}><Stem x={x} from={M(0)} to={M(s.mean)} hatch={g.modelled ? id : null} /><Dot x={x} y={M(s.mean)} have={j === 1} />
                    <text className="label halo" x={x} y={M(s.mean) + (s.mean < 0 ? 24 : -14)} textAnchor="middle">{sign(s.mean, 2)}</text></g>;
                }) : <>
                  <Stem x={mid} from={M(g.sides[0].mean)} to={M(g.sides[1].mean)} hatch={g.modelled ? id : null} />
                  {g.sides.map((s, j) => <g key={j}><Dot x={mid} y={M(s.mean)} have={j === 1} /><text className="label" x={mid + 16} y={M(s.mean) + 5}>{num(s.mean, lang, 2)}</text></g>)}
                  <text className="tick" x={mid + 16} y={(M(g.sides[0].mean) + M(g.sides[1].mean)) / 2 + 5}>{phone ? num(-g.gap, lang, 2) : t.gap(num(g.gap, lang, 2))}</text>
                </>}
              </g>
            );
          })}
          <text className="axis-text" x="0" y={LOWER_TITLE}>{t.average[view]}</text>
          {!change && names.map((n, j) => {
            const x = 2 * halfWidth(t.average[view], 7.4) + 22 + j * (2 * halfWidth(names[0]) + 34);
            return <g key={n}><Dot x={x} y={LOWER_TITLE - 5} have={j === 1} /><text className="axis-text" x={x + 13} y={LOWER_TITLE}>{n}</text></g>;
          })}
        </>;
      }}
    </Plot>
  );
}

/** One bar. Blocks too thin for their number have it beside them, on the outer side of the pair. */
function Bar({ side, x, width, Y, size, hatch, out }: { side: Side; x: number; width: number; Y: (v: number) => number; size: (v: number) => string; hatch: string | null; out: 1 | -1 }) {
  const blocks = stack(side.sizes).map((b, k) => {
    const a = Y(Math.max(b.from, b.to)), h = Math.abs(Y(b.from) - Y(b.to));
    return { k, v: b.v, y: a + 1, h: Math.max(1.5, h - 2), mid: a + h / 2, inside: h >= 18 };
  });
  // Clear of the zero line, on their own side of it.
  const beside = blocks.filter((b) => !b.inside), at = spread(beside.map((b) => (b.v < 0 ? Math.max(b.mid, Y(0) + 10) : Math.min(b.mid, Y(0) - 10))), 15), edge = out > 0 ? x + width : x;
  return <>
    {blocks.map((b) => (
      <g key={b.k} className={`k${b.k}`}><rect className="size" x={x} y={b.y} width={width} height={b.h} />{hatch && <rect x={x} y={b.y} width={width} height={b.h} fill={`url(#${hatch})`} />}
        {b.inside && <text className="band" x={x + width / 2} y={b.mid + 5} textAnchor="middle">{size(b.v)}</text>}</g>
    ))}
    {beside.map((b, i) => (
      <g key={b.k} className={`k${b.k}`}><rect className="size" x={edge + out * 5 - (out < 0 ? 7 : 0)} y={at[i] - 4} width="7" height="8" /><text className="tick beside halo" x={edge + out * 15} y={at[i] + 4.5} textAnchor={out > 0 ? "start" : "end"}>{size(b.v)}</text></g>
    ))}
  </>;
}

function Stem({ x, from, to, hatch }: { x: number; from: number; to: number; hatch: string | null }) {
  const box = { x: x - 6, y: Math.min(from, to), width: 12, height: Math.abs(to - from) };
  return <><rect className="gap-bar" {...box} />{hatch && <rect {...box} fill={`url(#${hatch})`} />}</>;
}

const Dot = ({ x, y, have }: { x: number; y: number; have: boolean }) => <circle className={have ? "dot" : "dot before"} cx={x} cy={y} r={have ? 8 : 7} />;

/** The reasons women give, folded under the chart. */
function Why({ data }: { data: F10 }) {
  const all = useT(), t = all.f10, lang = useLang(), r = data.reasons;
  const rows = () => [t.whyCsv, ...r.id.map((id, i) => [t.reasons[id], r.before[i], r.latest[i]])];
  return (
    <details className="why" data-chart="f10-reasons">
      <summary>{t.whyTitle}</summary>
      <p className="step"><strong>{t.why}.</strong></p>
      <p className="axis-title">{t.whyAxis}</p>
      <Reasons data={data} />
      <p className="source"><strong>{all.kind.observed}.</strong> {t.whyNote} {all.source}: {t.whySource}</p>
      <ChartMenu file="hijos-deseados-razones" csv={rows} table={rows}
        meta={{ title: fill(t.whyTitle, lang), subtitle: t.whyAxis, source: `${all.kind.observed}. ${t.whyNote} ${all.source}: ${t.whySource}`, section: ID,
          legend: [{ label: "2025", color: "var(--ink)" }, { label: "2018", color: "var(--muted)" }] }} />
    </details>
  );
}

function Reasons({ data }: { data: F10 }) {
  const t = useT().f10, lang = useLang(), r = data.reasons, row = 46, top = 26, whole = (v: number) => num(v, lang, 0);
  // Most given first, with "other" always last.
  const order = r.id.map((id, i) => ({ id, v: r.latest[i], old: r.before[i] })).sort((a, b) => +(a.id === "other") - +(b.id === "other") || b.v - a.v);
  const H = top + row * order.length, max = Math.max(...r.latest, ...r.before);
  return (
    <Plot heights={[H, H]} label={order.map((o) => `${t.reasons[o.id]}: ${whole(o.v)}, 2025; ${whole(o.old)}, 2018`).join(". ")}>
      {(W) => {
        const phone = W < 560, left = phone ? 116 : 190, w = (v: number) => (v / max) * (W - left - 108), now = W - 58;
        return <>
          <rect className="bar strong" x={now - 48} y="3" width="8" height="9" /><text className="label" x={now} y="12" textAnchor="end">2025</text>
          <path className="before-mark" d={`M${W - 40} 1v13`} /><text className="tick" x={W} y="12" textAnchor="end">2018</text>
          {order.map((o, i) => {
            const y = top + i * row, name = phone ? wrap(t.reasons[o.id], 15) : [t.reasons[o.id]];
            return (
              <g key={o.id}>
                {name.map((line, n) => <text key={line} className="name" x={left - 10} y={y + 17 + (n - (name.length - 1) / 2) * 17} textAnchor="end">{line}</text>)}
                <path className="bar strong" d={`M${left} ${y}h${Math.max(0, w(o.v) - 4)}a4 4 0 0 1 4 4v16a4 4 0 0 1 -4 4H${left}z`} />
                <path className="before-mark ring" d={`M${left + w(o.old)} ${y - 4}v32`} /><path className="before-mark" d={`M${left + w(o.old)} ${y - 4}v32`} />
                <text className="label" x={now} y={y + 17} textAnchor="end">{whole(o.v)}</text><text className="tick" x={W} y={y + 17} textAnchor="end">{whole(o.old)}</text>
              </g>
            );
          })}
        </>;
      }}
    </Plot>
  );
}
