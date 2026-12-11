import { useLang, useT } from "../i18n";
import { fill, PARTS } from "../lib/tokens";

/** 0 = Later, 1 = Fewer, 2 = None (GLOSSARY.md). */
export type Part = 0 | 1 | 2;

/** One of the three words, underlined in its colour and with its own stroke:
 *  an arrow for later, shortening bars for fewer, an empty dashed line for none. */
export const Mark = ({ part, children }: { part: Part; children: React.ReactNode }) => <span className={`mark p${part}`}>{children}</span>;

/** A text with its {numbers} filled in and its [later:words] marked. Year ranges stay on one line. */
export function Rich({ text }: { text: string }) {
  const lang = useLang();
  return <>{fill(text, lang).replace(/(\d)–(?=\d)/g, "$1\u2060–\u2060").split(/(\[\w+:[^\]]+\])/).map((s, i) => {
    const m = /^\[(\w+):([^\]]+)\]$/.exec(s);
    return m ? <Mark key={i} part={PARTS.indexOf(m[1]) as Part}>{m[2]}</Mark> : s;
  })}</>;
}

/** The form checkboxes under each headline: which of the three the figure explains. */
export function Explains({ parts }: { parts: Part[] }) {
  const t = useT();
  return (
    <p className="explains">
      <span className="vh">{t.explains}: {parts.map((p) => t.parts[p]).join(", ")}.</span>
      <span aria-hidden="true">{t.explains}</span>
      {t.parts.map((name, i) => {
        const on = parts.includes(i as Part);
        return (
          <span key={name} className={`p${i}${on ? " on" : ""}`} aria-hidden="true">
            <svg viewBox="0 0 16 16"><rect x="1" y="1" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" />{on && <path d="M1.5 1.5l13 13M14.5 1.5l-13 13" stroke="currentColor" strokeWidth="2.2" />}</svg>
            {on ? <Mark part={i as Part}>{name}</Mark> : name}
          </span>
        );
      })}
    </p>
  );
}
