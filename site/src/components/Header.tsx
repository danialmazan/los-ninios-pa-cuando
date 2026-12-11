import { useEffect, useRef, useState } from "react";
import { BUILT, useT, type ChapterId, type Lang } from "../i18n";
import { plain } from "../lib/tokens";
import { useLocationTick } from "../lib/url";
import { Logo } from "./Logo";

function toggleTheme() {
  const r = document.documentElement;
  r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = getComputedStyle(r).getPropertyValue("--bg").trim();
  // Its own key: danielalmazan.com's other projects share this storage.
  try { localStorage.setItem("los-ninos-tema", r.dataset.theme); } catch { /* no storage */ }
}

/** The chapter in the middle of the screen, to mark it in the menu. */
function useActiveChapter(): ChapterId | null {
  const [active, setActive] = useState<ChapterId | null>(null);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id as ChapterId);
    }, { rootMargin: "-45% 0px -50% 0px" });
    for (const id of BUILT) { const el = document.getElementById(id); if (el) io.observe(el); }
    return () => io.disconnect();
  }, []);
  return active;
}

/** Slim row, always visible. Past the opening, it also shows the chapter menu. */
export function Header({ lang }: { lang: Lang }) {
  const t = useT();
  useLocationTick();
  const [past, setPast] = useState(false);
  const active = useActiveChapter();
  useEffect(() => {
    const opening = document.getElementById("inicio");
    if (!opening) return;
    const io = new IntersectionObserver((entries) => setPast(!entries[entries.length - 1].isIntersecting), // the latest, when several arrive together
      { rootMargin: "-64px 0px 0px 0px" });
    io.observe(opening);
    return () => io.disconnect();
  }, []);
  // On narrow screens the menu scrolls sideways: keep the current chapter in sight.
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = menu.current, a = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && a && el.scrollWidth > el.clientWidth) el.scrollLeft += a.getBoundingClientRect().left - el.getBoundingClientRect().left - (el.clientWidth - a.offsetWidth) / 2;
  }, [active, past]);
  const base = import.meta.env.BASE_URL, here = location.search + location.hash;
  const toTop = (e: React.MouseEvent) => {
    e.preventDefault();
    history.replaceState(history.state, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <header className="topbar" data-past={past}>
      <div className="row">
        <a className="crumb" href="https://danielalmazan.com/" aria-label={t.home}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M6 6h9v20H6zM17 6a9 9 0 0 1 9 9h-9z" /><path fill="currentColor" fillOpacity=".42" d="M17 17h9a9 9 0 0 1-9 9z" /></svg>
          <span>Daniel Almazán</span>
        </a>
        <span className="slash" aria-hidden="true">/</span>
        <a className="brand" href="#inicio" onClick={toTop} aria-label={t.toTop}><span>{t.title}</span><Logo /></a>
        <nav className="menu" ref={menu} aria-label={t.menu}>
          {BUILT.map((id) => <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{plain(t.chapters[id])}</a>)}
        </nav>
        <div className="tools">
          <nav className="lang" aria-label={t.language}>
            <a href={base + here} lang="es" hrefLang="es" aria-current={lang === "es" ? "page" : undefined} aria-label="ES, español">ES</a>
            <a href={`${base}en/${here}`} lang="en" hrefLang="en" aria-current={lang === "en" ? "page" : undefined} aria-label="EN, English">EN</a>
          </nav>
          <button type="button" className="theme" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 5v14a7 7 0 0 0 0-14z" fill="currentColor" /></svg>
          </button>
        </div>
      </div>
    </header>
  );
}
