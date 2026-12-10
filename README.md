# ¿Y los niños pa' cuándo?

A data story on fertility in Spain: what changed, in which groups, and why. It is told through three components: **later**, **fewer**, **none**. The site goes up at danielalmazan.com.

## Where things are

- `docs/DECISIONS.md` lists every design decision. Terms are defined in `GLOSSARY.md` and the decisions that are hard to reverse are in `docs/adr/`.
- `docs/DATA_AUDIT.md`, `docs/METHODOLOGY.md` and `docs/PLAN.md` hold the feasibility matrix, the methods and the build plan.
- `config/sources.yml` lists every source. `data/sources.lock.json` records each file's URL, size, SHA-256 and download date.
- `R/` holds the pipeline functions and `_targets.R` the pipeline.
- `validation/` holds the checks against INE and HFD. The build stops if a gate fails.
- `exports/web/v1/` will hold the files the site reads, and `site/` the site itself (not started yet).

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

`scripts/acquire.R` downloads every source into `data-raw/`, which git ignores. The Human Fertility Database file (`data-raw/hfd/HFD.zip`) needs a free account, so it is downloaded by hand and never redistributed.
