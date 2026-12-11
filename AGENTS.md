# AGENTS.md — ¿Y los niños pa' cuándo?

- Before working, read `docs/DECISIONS.md`, `docs/METHODOLOGY.md`, `docs/PLAN.md`, `GLOSSARY.md` and `docs/SITE_DESIGN_GUIDELINES.md`. Use the glossary's terms in code, docs and site text.
- Never create a remote repository, push, publish, deploy or modify other projects without the user's explicit authorization in chat.
- Every number shown on the site must trace to a source recorded in `data/sources.lock.json`, through the web exports in `exports/web/v1/`. Missing data is shown as missing, never zero.
- Every series is flagged **Observed** or **Modelled**, and every explanatory figure carries its evidence tier (component / correlate / cause). No causal language for correlates.
- The "now" rule: statements about the present use the latest source. Data from the 2018 fertility survey never describes the present.
- The headline children-per-woman figure is INE's official one. Completed childlessness and family sizes come from censuses and surveys, never from register birth order. The one exception is childless by age (F07), which uses register first births adjusted to the 2011 census and is always **Modelled** (`docs/adr/0002`).
- Pipeline: R 4.5.1 with renv and targets. Raw downloads live in `data-raw/` (git-ignored). Run `Rscript scripts/acquire.R` to fetch sources and `Rscript -e 'targets::tar_make()'` to build. Never commit raw data. HFD files are never redistributed.
- Spain Spanish and British English on the site. Internal docs, code and comments in English.
- Record non-original assets (fonts, icons) and their licences in `docs/ASSETS.md`.
- Git commits: use the user's configured identity; no AI co-author or attribution lines.
