import { useId } from "react";
import { useLang, useT } from "../i18n";
import { fill } from "../lib/tokens";
import { Explains, Rich, type Part } from "./Mark";

export function FigureHead({ title, dek, explains }: { title: string; dek: string; explains?: Part[] }) {
  const lang = useLang();
  return (
    <div className="head">
      <h3>{fill(title, lang)}</h3>
      <p className="dek"><Rich text={dek} /></p>
      {explains && <Explains parts={explains} />}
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

/** One choice among a few; the active one is underlined in ink. */
export function Choice<V extends string>({ label, value, options, onChange }: { label: string; value: V; options: { id: V; label: string }[]; onChange: (v: V) => void }) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.id}><input type="radio" name={name} checked={o.id === value} onChange={() => onChange(o.id)} /><span>{o.label}</span></label>
      ))}
    </fieldset>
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

export function Waiting({ failed }: { failed?: boolean }) {
  const t = useT();
  return <p className="waiting" role={failed ? "alert" : "status"}>{failed ? t.failed : t.loading}</p>;
}
