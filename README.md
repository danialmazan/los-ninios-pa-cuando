# ¿Y los niños pa' cuándo?

A data story on fertility in Spain: what changed, in which groups, and why. It is told through three components: **later**, **fewer**, **none**. The site is at [danielalmazan.com/los-ninios-pa-cuando](https://danielalmazan.com/los-ninios-pa-cuando/), in Spanish and [English](https://danielalmazan.com/los-ninios-pa-cuando/en/).

## Where things are

- `docs/DECISIONS.md` lists every design decision. Terms are defined in `GLOSSARY.md` and the decisions that are hard to reverse are in `docs/adr/`.
- `docs/DATA_AUDIT.md`, `docs/METHODOLOGY.md` and `docs/PLAN.md` hold the feasibility matrix, the methods and the build plan.
- `config/sources.yml` lists every source. `data/sources.lock.json` records each file's URL, size, SHA-256 and download date.
- `R/` holds the pipeline functions and `_targets.R` the pipeline.
- `validation/` holds the checks against INE and HFD. The build stops if a gate fails.
- `exports/web/v1/` holds the files the site reads, written by the pipeline: one JSON per figure, the text tokens and a manifest with checksums and size budgets.
- `site/` is the website (Vite, React, TypeScript). Its frame comes from A todo gasto.

## Build

R 4.5.1 with renv.

```bash
Rscript -e 'renv::restore()'
```

```bash
Rscript scripts/acquire.R
```

```bash
Rscript -e 'targets::tar_make()'
```

```bash
Rscript -e 'testthat::test_dir("tests/testthat")'
```

## Site

Node 24 or later. Each command copies the data from `exports/web/v1/` first, and stops if a file doesn't match the manifest.

```bash
npm --prefix site install
```

```bash
npm --prefix site run dev
```

```bash
npm --prefix site test
```

```bash
npm --prefix site run test:e2e
```

The images for sharing are drawn from the exports with Chrome. Run this after the pipeline whenever the latest year changes; `npm test` fails until you do:

```bash
npm --prefix site run social
```

The posts for LinkedIn and X (a video, a GIF and a still of the seal, in each language) go to `exports/share/`, which git ignores. The GIF needs python3 with Pillow:

```bash
npm --prefix site run share
```

On GitHub, `.github/workflows/pages.yml` runs the same tests and the browser tests on every push to `main`, and publishes `site/dist` to GitHub Pages only if they all pass.

Numbers in the site's texts are never typed by hand: `site/src/i18n.ts` uses `{token}` names from `exports/web/v1/meta/tokens.json`. Claims written in words ("one baby in ten") are checked against the data in `site/src/content.test.ts`.

## Data

`scripts/acquire.R` downloads every source into `data-raw/`, which git ignores. The Human Fertility Database file (`data-raw/hfd/HFD.zip`) needs a free account, so it is downloaded by hand and never redistributed.

The figures come from INE (Instituto Nacional de Estadística) and Eurostat, reused with attribution, and from the Human Fertility Database, Max Planck Institute for Demographic Research (Germany) and Vienna Institute of Demography (Austria), [humanfertility.org](https://www.humanfertility.org/), data downloaded on 8 December 2026, CC BY 4.0. The `_hfd` columns in `validation/` are the Database's own estimates, kept beside ours as a check; for its data, please go to its website. Each source's address, licence and download date is in `config/sources.yml` and `data/sources.lock.json`, and on the site's [methodology page](https://danielalmazan.com/los-ninios-pa-cuando/en/methodology/).
