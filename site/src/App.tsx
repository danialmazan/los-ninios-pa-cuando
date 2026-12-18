import { useEffect } from "react";
import { Ages } from "./components/Ages";
import { BirthsSplit } from "./components/BirthsSplit";
import { BornAbroad } from "./components/BornAbroad";
import { Education } from "./components/Education";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { HundredWomen } from "./components/HundredWomen";
import { Rich } from "./components/Mark";
import { NoneFewer } from "./components/NoneFewer";
import { Opening } from "./components/Opening";
import { Regions } from "./components/Regions";
import { StillChildless } from "./components/StillChildless";
import { Timing } from "./components/Timing";
import { Trend } from "./components/Trend";
import { Wanted } from "./components/Wanted";
import { Unknowns, YourYear } from "./components/YourYear";
import { BUILT, LangCtx, useT, type ChapterId, type Lang } from "./i18n";

/** The figures of each chapter, in reading order. */
const FIGURES: Partial<Record<ChapterId, React.ComponentType[]>> = {
  "la-cifra": [Trend, BirthsSplit],
  "mas-tarde": [Ages, Timing],
  "menos-o-ninguno": [HundredWomen, NoneFewer, StillChildless],
  "quienes-y-donde": [Education, BornAbroad, Regions],
  "querer-y-tener": [Wanted],
  "tu-anio": [YourYear, Unknowns],
};

export function App({ lang }: { lang: Lang }) {
  // With an #anchor, scroll again once the figures have their real height.
  useEffect(() => {
    if (!location.hash) return;
    const go = () => document.getElementById(location.hash.slice(1))?.scrollIntoView();
    const timers = [0, 400].map((ms) => setTimeout(go, ms));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <LangCtx.Provider value={lang}>
      <Header lang={lang} />
      <main>
        <Opening />
        {BUILT.map((id) => <Chapter key={id} id={id} />)}
      </main>
      <Footer />
    </LangCtx.Provider>
  );
}

function Chapter({ id }: { id: ChapterId }) {
  const t = useT();
  return (
    <section className="chapter" id={id} aria-labelledby={`${id}-t`}>
      {/* The card's own title says it already. */}
      <h2 id={`${id}-t`} className={id === "tu-anio" ? "vh" : undefined}><Rich text={t.chapters[id]} /></h2>
      {t.bridges[id] && <p className="bridge"><Rich text={t.bridges[id]} /></p>}
      {FIGURES[id]?.map((F, i) => <F key={i} />)}
    </section>
  );
}
