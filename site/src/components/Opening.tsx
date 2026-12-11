import { useFigure, type F03 } from "../data";
import { useT } from "../i18n";
import { BirthYear } from "./BirthYear";
import { Rich } from "./Mark";
import { Seal } from "./Seal";

export function Opening() {
  const t = useT();
  const { data } = useFigure<F03>("f03");
  return (
    <section className="opening" id="inicio">
      <div className="masthead">
        <h1>{t.title}</h1>
      </div>
      <div>
        <div className="lede">{t.lede.map((p) => <p key={p}><Rich text={p} /></p>)}</div>
        <BirthYear />
      </div>
      <Seal data={data} />
    </section>
  );
}
