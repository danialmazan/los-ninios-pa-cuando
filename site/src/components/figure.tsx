import { useId } from "react";
import { useLang, useT } from "../i18n";
import { useMedia } from "../lib/hooks";
import { fill } from "../lib/tokens";
import { Explains, Rich, type Part } from "./Mark";

export function FigureHead({ title, dek, points, explains }: { title?: string; dek: string; points?: string[]; explains?: Part[] }) {
  const lang = useLang();
  return (
    <div className="head">
      {title && <h3>{fill(title, lang)}</h3>}
      <p className="dek"><Rich text={dek} /></p>
      {points && <ul className="points">{points.map((p) => <li key={p}><Rich text={p} /></li>)}</ul>}
      {explains && <Explains parts={explains} />}
    </div>
  );
}

/** A highlighted box for the one idea a chart needs explained first. With `heads`, it opens the figure and stands in for its title. */
export function Callout({ title, text, heads }: { title: string; text: string[]; heads?: boolean }) {
  const lang = useLang(), Title = heads ? "h3" : "p";
  return <div className="callout" role="note" aria-label={fill(title, lang)}><Title className="callout-title">{fill(title, lang)}</Title>{text.map((p) => <p key={p}><Rich text={p} /></p>)}</div>;
}

/** A longer explanation, folded until the reader asks for it. */
export function Fold({ title, text }: { title: string; text: string[] }) {
  return <details className="why"><summary>{title}</summary>{text.map((p) => <p key={p}><Rich text={p} /></p>)}</details>;
}

/** A list to choose from, inside a sentence. */
export function Select<V extends string | number>({ label, value, options, onChange }: { label: string; value: V; options: { id: V; label: string }[]; onChange: (v: V) => void }) {
  return (
    <label className="select"><span>{label}</span>
      <select value={value} onChange={(e) => onChange(options[e.target.selectedIndex].id)}>{options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
    </label>
  );
}
/** Birth years or calendar years, with the reader's one named where the list has room for it. */
export function useYearOptions() {
  const t = useT(), phone = useMedia("(max-width: 599px)");
  return (years: number[], reader: number | null) => years.map((y) => ({ id: y, label: y === reader && !phone ? t.mine(y) : String(y) }));
}

/** Goes to the reader's own year. On phones it only says "your year", to stay on the row. */
export function MineButton({ year, pressed, onClick }: { year: number; pressed?: boolean; onClick: () => void }) {
  const t = useT();
  return <button type="button" className="jump mine" aria-pressed={pressed} onClick={onClick}><span className="wide">{t.mine(year)}</span><span className="narrow" aria-hidden="true">{t.mineShort}</span></button>;
}

/** The year of a chart that plays: the year itself, play, a slider and the reader's year, in one row. */
export function YearControls({ year, first, last, mine, playing, toggle, go }: { year: number; first: number; last: number; mine: number | null; playing: boolean; toggle: () => void; go: (y: number) => void }) {
  const t = useT();
  return (
    <div className="controls">
      <span className="year">{year}</span>
      <PlayButton playing={playing} onClick={toggle} />
      <input type="range" min={first} max={last} value={year} aria-label={t.year} onChange={(e) => go(+e.target.value)} />
      {mine && mine !== year && <MineButton year={mine} onClick={() => go(mine)} />}
    </div>
  );
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  const t = useT();
  return (
    <button type="button" className="play" onClick={onClick} aria-label={playing ? t.pause : t.play}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 2.5v15l12-7.5z"} /></svg>
    </button>
  );
}

/** One choice among a few: a row of joined buttons, the active one filled in. Not a fieldset: Safari always gives a legend its own row. */
export function Choice<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: { id: V; label: string }[]; onChange: (v: V) => void }) {
  const name = useId();
  return (
    <div className="choice" role="radiogroup" aria-labelledby={`${name}l`}>
      <span className="choice-name" id={`${name}l`}>{label}</span>
      <div className="options">
        {options.map((o) => (
          <label key={o.id}><input type="radio" name={name} checked={o.id === value} onChange={() => onChange(o.id)} /><span>{o.label}</span></label>
        ))}
      </div>
    </div>
  );
}

/** Light pencil hatching for modelled values: thin, half-transparent stripes the colour of the paper. */
export function Hatch({ id, size = 6, stripe = 1.1, paper = "var(--bg)" }: { id: string; size?: number; stripe?: number; paper?: string }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={stripe} height={size} style={{ fill: paper, fillOpacity: .5 }} />
    </pattern>
  );
}
export const useHatchId = () => `h${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** The hatching beside its meaning, in a legend. */
export function HatchKey({ color = "var(--k2)" }: { color?: string }) {
  const id = useHatchId();
  return <svg viewBox="0 0 20 14" aria-hidden="true"><defs><Hatch id={id} /></defs><rect width="20" height="14" style={{ fill: color }} /><rect width="20" height="14" fill={`url(#${id})`} /></svg>;
}

export function Waiting({ failed }: { failed?: boolean }) {
  const t = useT();
  return <p className="waiting" role={failed ? "alert" : "status"}>{failed ? t.failed : t.loading}</p>;
}
