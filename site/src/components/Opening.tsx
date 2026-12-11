import { useState } from "react";
import { useFigure, type F03, type F05 } from "../data";
import { useT } from "../i18n";
import { BIRTH_MAX, BIRTH_MIN, useReader } from "../lib/url";
import { Rich } from "./Mark";
import { Seal } from "./Seal";

export function Opening() {
  const t = useT();
  const { data } = useFigure<F03>("f03");
  return (
    <section className="opening" id="inicio">
      <div className="masthead">
        <h1>{t.title}</h1>
        <p className="tagline"><Rich text={t.tagline} /></p>
      </div>
      <div>
        <div className="lede">{t.lede.map((p) => <p key={p}><Rich text={p} /></p>)}</div>
        <BirthYear />
      </div>
      <Seal data={data} />
    </section>
  );
}

/** Optional: the reader's birth year, marked on every birth-year figure and kept in the URL. */
function BirthYear() {
  const t = useT().born;
  const { data } = useFigure<F05>("f05");
  const [year, setYear] = useReader();
  const [text, setText] = useState(year ? String(year) : "");
  const message = !text ? t.hint
    : !year ? t.range(BIRTH_MIN, BIRTH_MAX)
      : !data || year < data.pending.from ? t.done(year)
        : year <= data.pending.to ? t.pending(year) : t.young(year);
  return (
    <div className="born">
      <label htmlFor="born">{t.label}</label>
      <input id="born" inputMode="numeric" maxLength={4} autoComplete="off" placeholder="1990" value={text}
        aria-describedby="born-note" aria-invalid={text.length === 4 && !year}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setText(v); setYear(v); }} />
      <p id="born-note" role="status">{message}</p>
    </div>
  );
}
