import { useEffect, useRef, useState } from "react";
import { BUILT, useLang, useT, type ChapterId, type Lang } from "../i18n";
import { pagePath, yearQuery, type PageId } from "../lib/paths";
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

/** Three bars that open the list of chapters and the methodology. Escape, a click outside or choosing one closes it. */
function Menu({ page }: { page: PageId }) {
  const t = useT(), lang = useLang(), home = page === "article" ? "" : pagePath("article", lang) + yearQuery(), active = useActiveChapter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null), button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    addEventListener("pointerdown", outside); addEventListener("keydown", key);
    return () => { removeEventListener("pointerdown", outside); removeEventListener("keydown", key); };
  }, [open]);
  return (
    <nav className="menu" ref={box} aria-label={t.menu} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button type="button" ref={button} aria-expanded={open} aria-controls="chapters" aria-label={t.menu} title={t.menu} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? "M5.5 5.5l13 13M18.5 5.5l-13 13" : "M4 6.5h16M4 12h16M4 17.5h16"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <ul id="chapters" hidden={!open}>
        {BUILT.map((id) => <li key={id}><a href={`${home}#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => setOpen(false)}>{plain(t.chapters[id])}</a></li>)}
        <li className="apart"><a href={pagePath("methods", lang) + yearQuery()} aria-current={page === "methods" ? "page" : undefined}>{t.methods}</a></li>
      </ul>
    </nav>
  );
}

/** Slim row, always visible. */
export function Header({ lang, page = "article" }: { lang: Lang; page?: PageId }) {
  const t = useT();
  useLocationTick();
  const here = location.search + location.hash;
  const toTop = (e: React.MouseEvent) => {
    e.preventDefault();
    history.replaceState(history.state, "", location.pathname + location.search);
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <header className="topbar">
      <div className="row">
        <a className="crumb" href="https://danielalmazan.com/" aria-label={t.home}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M6 6h9v20H6zM17 6a9 9 0 0 1 9 9h-9z" /><path fill="currentColor" fillOpacity=".42" d="M17 17h9a9 9 0 0 1-9 9z" /></svg>
          <span>Daniel Almazán</span>
        </a>
        <span className="slash" aria-hidden="true">/</span>
        <a className="brand" {...(page === "article" ? { href: "#inicio", onClick: toTop, "aria-label": t.toTop } : { href: pagePath("article", lang) + yearQuery() })}><span>{t.title}</span><Logo /></a>
        <div className="tools">
          <nav className="lang" aria-label={t.language}>
            <a href={pagePath(page, "es") + here} lang="es" hrefLang="es" aria-current={lang === "es" ? "page" : undefined} aria-label="ES, español">ES</a>
            <a href={pagePath(page, "en") + here} lang="en" hrefLang="en" aria-current={lang === "en" ? "page" : undefined} aria-label="EN, English">EN</a>
          </nav>
          <button type="button" className="theme" onClick={toggleTheme} aria-label={t.theme} title={t.theme}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M12 5v14a7 7 0 0 0 0-14z" fill="currentColor" /></svg>
          </button>
          <Menu page={page} />
        </div>
      </div>
    </header>
  );
}
