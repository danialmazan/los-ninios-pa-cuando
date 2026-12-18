import { useEffect, useId, useRef, useState } from "react";
import { useFigure, type F05 } from "../data";
import { useT } from "../i18n";
import { BIRTH_MAX, BIRTH_MIN, useReader } from "../lib/url";

/** Optional: the reader's birth year, marked on every birth-year figure and kept in the URL.
 *  It's asked for in the opening and again at the card (`brief`), and both fields stay the same. */
export function BirthYear({ brief = false }: { brief?: boolean }) {
  const t = useT().born, id = useId();
  const { data } = useFigure<F05>("f05");
  const [year, setYear] = useReader();
  const [text, setText] = useState(year ? String(year) : "");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (document.activeElement !== input.current) setText(year ? String(year) : ""); }, [year]); // changed in the other field
  const message = !text ? (brief ? "" : t.hint)
    : !year ? t.range(BIRTH_MIN, BIRTH_MAX)
      : brief ? "" : !data || year <= data.year[data.year.length - 1] ? t.done(year) : t.young(year);
  return (
    <div className={brief ? "born brief" : "born"}>
      <label htmlFor={id}>{t.label}</label>
      {/* Enter keeps the year and closes the keyboard. Without this, phones go on to the next field, which is the card's, far below. */}
      <input id={id} ref={input} inputMode="numeric" enterKeyHint="done" maxLength={4} autoComplete="off" placeholder="1990" value={text}
        aria-describedby={`${id}-note`} aria-invalid={text.length === 4 && !year}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, ""); setText(v); setYear(v); }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} />
      <p id={`${id}-note`} className="born-note" role="status">{message}</p>
    </div>
  );
}
