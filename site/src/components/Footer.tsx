import { useLang, useT } from "../i18n";
import { pagePath, yearQuery } from "../lib/paths";
import { TOKENS } from "../lib/tokens";
import { Logo } from "./Logo";

export function Footer() {
  const t = useT(), lang = useLang();
  return (
    <footer className="site-footer">
      <a className="author" href="https://danielalmazan.com/">danielalmazan.com</a>
      <span className="credit">{t.footer(TOKENS.latest_year[lang])} <a href={pagePath("methods", lang) + yearQuery()}>{t.methods}</a></span>
      <span className="fbrand">{t.title} <Logo /></span>
    </footer>
  );
}
