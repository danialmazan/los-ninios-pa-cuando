# Methodology (Phase 1)

Status: draft for sign-off, 8 December 2026. This document applies [DECISIONS.md](DECISIONS.md) and [DATA_AUDIT.md](DATA_AUDIT.md). Bold terms are defined in [GLOSSARY.md](../GLOSSARY.md). The scope here is v1. Methods that only v2 needs are summarised in §12.

## 1. Rules that apply everywhere

- **Headline figure.** The headline **Children per woman** is INE's official figure. Every other period figure is ours, and our national series must reproduce INE's within the tolerances in §11 before any breakdown is published ([ADR 0001](adr/0001-official-headline-own-breakdowns.md)).
- **None and Fewer.** Completed levels come from censuses and surveys, never from register birth order. Childless by age (§5.4) uses the register, adjusted to the 2011 census ([ADR 0002](adr/0002-childlessness-from-censuses-and-surveys.md)).
- **Labels on every figure.** Each figure carries:
  - its evidence tier: **Component**, **Correlate**, **Cause** or none
  - an **Observed** or **Modelled** flag on every series
  - its sources, with the download date
- **The "now" rule.** Statements about the present use the latest source.
- **Numbers in text.** Numbers in the site's text are generated from the exports as tokens, never typed by hand.
- **Women only.** Rates refer to women unless stated otherwise.

## 2. Harmonised data

### 2.1 Birth register microdata (MNP nacimientos), 1975–2025

One record per live birth registered in Spain, including about 100–1,100 a year to mothers resident abroad. Birth counts use every record, as INE's totals do. Rates use mothers resident in Spain only, as INE's indicators and HFD do. The harmonised variables:

| Variable | Construction | Years |
|---|---|---|
| Year and month of birth | Direct | 1975–2025 |
| Mother's age | Completed years at birth from the mother's birth month and year. Age in months is kept for percentiles. Ages ≤14 are folded into 15 and ≥50 into 49, as INE does | 1975–2025 |
| Birth order | Live-birth order: the count of live-born children including this delivery, `NUMHIJOS` (1975–79), `NUMHIV` (1980–95) and `NUMHV` (1996–2006); INE's own order `SORDENV` (2007+), which numbers twins in sequence. The pre-2007 counts never take the value 0, so they include the current birth | 1975–2025 |
| Marital status | Legitimacy (1975–79) → married yes/no (1980–2006) → legal status collapsed to married / not married (2007+) | 1975–2025 |
| Mother's country of birth | `PAISNXM`, province of birth and the country-size flag. In 2007–11 Spain-born mothers have a province and no country; from 2012 Spain is country 108. A blank country with flag 2 is "rest of countries" (born abroad). Neither field present means not stated | 2007–2025 |
| Mother's nationality | Spanish / foreign, plus country | 1996–2025 |
| Mother's education | Harmonised to low / medium / high (ISCED 0–2, 3–4, 5+) | 2016–2023 (v2) |
| Residence | Autonomous community and province | 1975–2025 |
| Weeks of gestation | `SEMANAS`, for conception month | 1980–2025 |

Our national birth counts must match INE's published totals exactly for every year. The 2016–2022 files are taken from INE's republication of 24 July 2024. Every raw file is recorded with its URL, size, SHA-256 and download date.

### 2.2 Population denominators

- **Women by single year of age.** ECP table 56934 (1971+). The mean population of year *t* is the average of the 1 January stocks of *t* and *t*+1, used for every year. INE used 1 July intercensal estimates until 2020; any difference shows up in the §11 checks.
- **By country of birth.** ECP 56938 covers 12 birth regions by single age (2002+). ECP 56937 covers about 60 countries by 5-year age group.

### 2.3 Fertility surveys (Encuesta de Fecundidad)

| Edition | Universe | Use in v1 |
|---|---|---|
| 1985 | Women 18–49 | Desired number, shown separately (§7) |
| 1999 | Women 15–49 | Desired number; reasons. Not used for family-size levels (§5.1) |
| 2018 | Women and men 18–55 | "2018" comparison points; birth histories; family sizes for women born 1967–73, calibrated to the register (§5.1) |
| 2025 | Women and men 18–55, interviewed September 2025 – March 2026 | Microdata (17 December 2026): desired number; gap; reasons; family sizes for women born 1970–80, calibrated (§5.1); check on childless by age (§5.4) |

- Trends across editions use women aged 18–49, the population every edition covers.
- All estimates use the survey weights (`FACTOR`, `FELEVACI`).

### 2.4 Censuses 1991 and 2011

We use INE microdata for women's children ever born, education, country of birth and birth year. We compute everything ourselves rather than republishing CFE tables, because CFE's terms restrict republishing original tabulations. CFE serves as a cross-check, fetched from its web interface.

### 2.5 Other sources

- **HFD** (`data-raw/hfd/HFD.zip`): Spain and its peer countries.
- **HFD STFF:** monthly births.
- **Eurostat** `demo_find`: peer countries, including Greece.
- **OECD Family Database** and the **VID Data Sheet 2026**: benchmarks.

## 3. Period fertility

- **Age-specific rate:** *f*(x,t) = B(x,t) / P̄(x,t), for single ages 15–49.
- **Children per woman:** TFR(t) = Σ f(x,t).
- **By birth order:** the same formulas with order-specific births.
- **Mean age at birth:** MAB(t) = Σ (x+0.5)·f(x,t) / Σ f(x,t), overall and by birth order.

**Long-run series.** HFD covers 1922–1974. Our own series runs from 1975, cross-checked against HFD for 1975–2023 and against INE's official figures. Years before 1975 are drawn as lower quality.

**Births decomposition (A2, H2).** Births change between two years because of three factors:
- the number of women aged 15–49
- their age mix
- age-specific rates

The change is split with the three-factor Das Gupta (Shapley) decomposition. It is a **Component**. The figure compares any year from 1975 with the latest. It opens on 1980, the last year at replacement level; 2008, the last peak, is quoted in the text.

**Replacement level.** 2.1 children per woman, the conventional figure for countries with low mortality. It is above 2 because more boys than girls are born (106 boys per 100 girls in 2025, from the register) and because some girls die before the end of their childbearing years. The last year at or above it was 1980 (2.21); 1981 was 2.04.

## 4. Later: timing

**Order-specific timing adjustment (Bongaarts–Feeney):**
- adjTFRᵢ(t) = TFRᵢ(t) / (1 − rᵢ(t)), where rᵢ(t) = [MABᵢ(t+1) − MABᵢ(t−1)] / 2
- adjTFR(t) is the sum over birth orders (1, 2, 3, 4+)

**Sources by year:**
- HFD for 1976–2022.
- Our own computation for 2023–2024.
- 2025 uses a backward difference and is flagged.

**The range shown as Later.** The lower and upper bounds come from two estimates:
- the yearly adjustment
- the same adjustment with rᵢ smoothed over 3 years

The VID tempo-and-parity-adjusted figure (1.27 in 2022) is drawn as a benchmark point. **Later**(t) = TFR(t) − adjTFR(t), drawn as a band. It is **Modelled**.

**Caveat.** Over-reported first births distort order-specific mean ages. HFD judges the adjustment little affected. We also compute it with birth orders pooled, as a sensitivity check.

**As built (9 December 2026).** HFD's published adjusted figure matches our yearly method, so our own computation is used for every year and HFD's is kept as a check. In 2024 and 2025 only one method is available (yearly for 2024, the backward difference for 2025), so the band collapses to a line; both years are flagged.

## 5. None and Fewer: completed cohorts

### 5.1 Family sizes by birth year ("100 women")

- **Measure.** For each birth year, the share of women with 0, 1, 2 or 3+ children by age 45. Births after 45 add less than 0.5%.
- **Women covered.** Spain-born women. Women born abroad are covered in their own chapter, because many of their births happened before arrival and immigration changes who is counted (see §13).

**Sources by birth year** (ADR 0002, amended 9 December 2026). Each birth year has one source for its level. Other sources for the same women are kept as checks.

| Source | Birth years | Status |
|---|---|---|
| Census 1991 | 1907–1945 (aged 45–84 in 1991) | **Observed** |
| Census 2011 | 1946–1966 | **Observed** |
| Survey 2018, calibrated | 1967–1969 | **Modelled** |
| Surveys 2018 and 2025 together, calibrated | 1970–1973 | **Modelled** |
| Survey 2025, calibrated | 1974–1980 | **Modelled** |

- **Two surveys, same women (1970–1973).** They were 45–48 in 2018 and 52–55 in 2025. Each survey counts in proportion to its number of women, and the two are then calibrated together: about 770 women per birth year instead of 430. From 1974 there are about 330.

- **Two censuses, same women (1925–1945).** The census taken nearer to age 45 is used. In 2011 these women were 65–85: the 2011 census gives about 0.06 fewer children than the register and 1–3 points more childlessness than the 1991 census for the same birth years.
- **The 1985 and 1999 surveys** are not used for levels. Single women are under-represented in the 1999 survey at 45–49, and its childlessness is 6–7% against 13–14% in the 2011 census for the same women.
- **Children counted.** Biological children only (`NHIJOBIO` in 2018 and 2025), never INE's "own or partner's children".

**Calibrating the surveys to the register (women born 1967 on).** Among Spain-born women aged 45 and over, the 2018 survey reports about 0.2–0.3 fewer biological children than the register. Its childlessness is 7–9 points above the 2011 census where both exist ([survey vs register](research/survey_vs_register.md)). So within each birth year:
1. **Target.** The register's completed fertility for Spain-born women of that birth year, cumulated to the interview year or to age 45, whichever comes first.
   - Births come from the register by the mother's birth year, and women from ECP 1 January stocks, as in HFD's period-cohort tables.
   - Spain-born women are identified by birthplace from 2007, by Spanish nationality in 2002–2006, and as all women up to 2001.
   - The nationality stand-in is within 0.003 of birthplace in 2007–2012. Foreign nationals were under 3% of residents before 2002.
   - For all women, our figure matches HFD's within 0.008 for every birth year 1960–1978.
2. **Tilting.** Survey weights are multiplied by exp(λ·k), where k is the woman's number of children, and rescaled to the same total. λ is chosen so the weighted mean equals the target. This is the smallest change to the weights, in Kullback–Leibler terms, that meets the target.
3. **Range.** The calibrated shares are **Modelled**. The unadjusted survey shares are the other edge of the range. The chart shows the calibrated shares; the methodology page gives both.

**Back-test.** Women born 1962–1966 are in both the 2018 survey and the 2011 census. Calibrated exactly as above, the survey's pooled shares come within 2.4 points of the census on every family size (`validation/calibration_backtest.csv`):

| Pooled 1962–66 | Census 2011 | Survey, unadjusted | Survey, calibrated |
|---|---|---|---|
| No children | 18.5% | 25.5% | 17.7% |
| One | 21.7% | 24.6% | 21.9% |
| Two | 47.5% | 40.5% | 45.8% |
| Three or more | 12.2% | 9.4% | 14.6% |

- The method gets childlessness right to within about a point. It overstates families of three or more by about 2.5 points, at the expense of two-child families.
- Of the alternatives tested, tilting on min(k, 2), min(k, 3), √k or on having any child, tilting on k had the smallest error on childlessness and overall.
- Single birth years have about 450 women, so a single-year share has a standard error of about 2 points. The gate applies to the pooled five years, with 3 points per share.

### 5.2 Breaking the change into None and Fewer (B2)

Completed fertility is written with parity progression ratios:

CCF = p₀ · (1 + p₁ · (1 + p₂ · (1 + m₃)))

- p₀: the share who have a first child
- p₁ and p₂: the progressions 1→2 and 2→3
- m₃: the mean number of extra children among women with 3+

Between two birth years, a Shapley decomposition assigns the change in CCF to the four terms:
- **None** = the term for p₀
- **Fewer** = the terms for p₁, p₂ and m₃. These are also shown separately: fewer second children, fewer large families.

The split is a **Component**.

### 5.3 How the three parts fit together (H1)

**Period view:** ΔTFR = ΔLater + ΔadjTFR.

**Cohort view:** adjTFR estimates the number of children women end up having. Each period is linked to the birth year at its mean age (born ≈ t − MAB(t)), and ΔadjTFR is compared with ΔCCF for those birth years. ΔCCF is then split into **None** and **Fewer**.

The difference between ΔadjTFR and ΔCCF is shown, not hidden. The site presents the period and cohort views as two linked panels. Their sum is approximate, and the site says so.

### 5.4 Younger women (B4)

For women born 1981–2007, the share still childless at each age is taken from the 2025 survey: birth histories if the microdata is out, otherwise its tables by age group. It is set against older birth years at the same ages, using 2018 birth histories and census 2011 by age. Everything here is **Observed**. There are no projections in v1.

**As built (9 December 2026).** The 2018 birth histories were checked against the 2011 census: the share childless on 1 November 2011, by birth year, from each source (`validation/histories_backtest.csv`).
- **Born 1963–1972:** unadjusted histories are 5.6 points above the census; calibrated ones are 0.2 points above.
- **Born 1973–1990:** unadjusted histories are within about a point of the census on average.
- **Therefore:** histories use calibrated weights (§5.1) for women born up to 1973 (**Modelled**) and unadjusted weights from 1974 (**Observed**).
- **Completeness:** a birth year is shown at age *a* only if all its women had reached *a* by 2018, and with 50 or more women.

**Replaced on the site (11 December 2026).** F07 now uses first births from the register, adjusted to the 2011 census, for women born in Spain from 1960 to 2005, at ages 20–45 ([ADR 0002](adr/0002-childlessness-from-censuses-and-surveys.md), last amendment).
- **First births:** the share of births that are first ones, by birth year and age, times the rate of women born in Spain. From 2007 the share is that of mothers born in Spain; before, that of Spanish mothers or of all mothers, the same proxies as the rates.
- **Adjustment:** mothers in the census ÷ mothers in the register on 1 November 2011, per birth year. Birth years under 32 at the census take the mean of 1974–79.
- **Age:** the value at exact age *a* is the mean of the two year-ends around it, so a birth year has a value at 35 once all its women are 35. With births up to 2025, the last one is 1990.
- **Status:** **Modelled** throughout. The survey histories above are now a check, not the source.

**Checked against the 2025 survey (17 December 2026).**
- **Same exact age** (`validation/childless_at_interview.csv`). Each Spain-born woman's answer is set against the F07 series at the exact age she had at her interview. Childless, survey / F07: 67% / 68% at 30–34, 45% / 41% at 35–39, 29% / 28% at 40–44. With calibrated weights the survey gives 66%, 41% and 27%.
- **At 35** (`validation/childless_register.csv`). For women born 1983–1989, the mean difference is 0.5 points.
- **Why INE's table looks lower at 30–34.** INE publishes 64% for Spanish women, and F07 averages 70% over exact ages 30 to 34. Women aged "30 to 34" are 32.5 on average, not 32, which takes 2 points off. INE also counts the partner's children and goes by nationality, not birthplace, which explains about 3 more. The rest, about a point, is within the survey's margin.

### 5.5 Your birth year (I2)

Children by each age for every birth year (1907–2010) come from HFD cohort rates. Total cohort births are not affected by birth-order errors. Childlessness by age for the reader's birth year comes only from surveys and censuses (§5.1, §5.4).

**As built (11 December 2026).** The card uses our own register series for women born in Spain from 1960 to 2005, so that it matches F07: children per woman so far at exact ages 20–45 (the mean of the two year-ends around each age), **Observed**. Childlessness comes from the F07 series (§5.4), **Modelled**. Up to women born in 1980 the card shows family sizes (§5.1); until 17 December 2026 it was up to 1973.

## 6. Age at birth (C1–C4)

**What we compute:**
- Age-specific rates by year (an animated curve from 1975 to 2025).
- The 10th, 25th, 50th, 75th and 90th percentiles of mother's age (in months) by birth order and year.
- Shares of births to mothers under 20 and at 40+.

**Whole distribution or only the tails?** The change in mean age between two years is split into contributions by age band (<20, 20–24, …, 40+) using the shares of births in each band. That shows whether the move comes from the whole distribution or from its ends. It is a **Component**.

**Caveat.** Mean age at first birth is nudged up by over-reported first births; the site notes this.

## 7. Wanted vs had (G1–G8)

**Question wording, checked against layouts and questionnaires:**

| Edition | Question | Variable |
|---|---|---|
| 1999 | "número de hijos que le gustaría o le hubiera gustado tener" | `NUMDESEO`, after `DESEOHIJ` |
| 2018 | "¿Cuántos hijos en total hubiera deseado o desea tener?", after "¿Le hubiera gustado o le gustaría tener hijos?" | 7.5.1 / 7.5.9 |
| 2025 | Same wording as 2018 | 7.5.1 / 7.5.9 |
| 1985 | "Si pudiera elegir ahora, ¿qué número de hijos desearía tener?", a hypothetical that sits in a module about the union | `P435` |

- **Comparable series.** 1999, 2018 and 2025 are treated as one comparable **Desired number** series.
- **1985** is a different question. It is drawn as a separate marker, not joined to the line.
- **Ideal number.** None of the fertility surveys from 1999 onwards asks for the ideal number in general; they ask the ideal *age* at first birth. **Ideal number** is therefore out of v1, unless CIS study 3475 (2024) is added.

**Gap.**
- Women aged 40+: **Desired number** minus children born.
- Women under 40: **Desired number** minus (children so far + additional **Intended number**), labelled as an outlook.
- Both are weighted means and distributions, with intervals.

**Reported reasons.** The surveys' reason lists (19 items in 1999, a similar list in 2018 and 2025) are mapped to the brief's categories. The full mapping table goes in the appendix.

| Category | Includes |
|---|---|
| Money | Insufficient resources, unemployment, job insecurity |
| Housing | |
| Work–life | Work demands, reconciliation, childcare |
| Partner | No partner, partner did not want children |
| Health and age | Health problems, too old, infertility |
| Preference | Freedom, other priorities, studies |
| Other | |

Reasons are shown as shares of the women who report a **Gap**, never as effects.

**As built (9 December 2026).**
- **Calibrated children.** The **Gap** at 40–49 uses adjusted children for Spain-born women: 1999 as below, 2018 as in §5.1. It is **Modelled**; unadjusted figures for all women are kept alongside.
- **Job situation.** It counts under Work–life, as in INE's 2025 tables, which group "razones laborales o de conciliación" together.
- **Still intends.** "Porque todavía quiero tener más hijos" is kept as its own category.
- **Outlook under 40.** The intended number was asked only of women intending a child in the next three years. Women who intend one later count as intending one.

**2025 microdata (17 December 2026).**
- **Gap.** 2025 is now measured as 2018: Spain-born women, their own children, calibrated to the register. **Modelled**.
- **Reasons.** The 2025 questionnaire numbers its answers differently from 2018 and drops seven of them. Each one keeps the category its wording had in 2018 (`REASONS_GAP_2025` in `R/f_wanted.R`).
- **Intentions.** In 2025 codes 1–2 mean yes and 3–4 no; in 2018, 1 yes and 6 no.

**Family sizes wanted and had (18 December 2026).** The figure compares the children wanted and had by the same women, Spain-born and aged 40–49, as family sizes and on average.
- **1999 is matched to the 2011 census.** Calibrating only the average left 10 in 100 women without children in 1999. The census gives 14 for the same birth years, and F05 already uses it. Each birth year (1948–1959) now takes the census's split into none, one, two and three or more (`match_family_sizes`). This is the rule of §5.1: up to 1966, the census.
- **Effect.** Children had in 1999 go from 2.01 to 1.99, children wanted from 2.41 to 2.40, and the **Gap** from 0.40 to 0.41. The unadjusted survey gives 2.18, 2.50 and 0.32.
- **Check.** The register, which is not used to build it, gives 2.00 children against 1.99 (HFD's cohort fertility to mid-1999). Children born after 1999 are in the census count, but almost no woman of these ages had any.
- **Weights.** The adjustment changes the weight of each woman, so it also moves the family sizes she wanted.
- **Margins.** From one survey to the next, changes in the sizes of less than 2–3 points can be down to the samples (95%, from the effective number of women).

## 8. Women born abroad (F1–F5)

**Rates by region of birth.** Single-age rates for Spain-born women and for each of the 12 birth regions (2007–2025) use births by mother's country of birth over ECP 56938.

**Rates by country.** Individual countries use 5-year age groups (ECP 56937): TFR = 5·Σ f₅. A country is shown if it has at least 1,000 births in a 3-year window. Smaller countries stay inside their region. Years are pooled in 3-year windows where yearly counts are thin.

**Contribution and "Spain-born only".** TFR(all women) − TFR(Spain-born only) is the contribution of women **Born abroad**. "Spain-born only" is drawn as a **Scenario**.

**Convergence or a different country mix (F4).** The change in the age-specific rate of all women born abroad, at each age, is split into:
- change in the country mix at that age
- change in rates within each country

Summing over ages gives a split of their TFR change, 2007 → 2025. It is a **Component**.

**As built (9 December 2026).**
- **Country categories.** These are ECP 56937's: named countries, each region's "other country", and North America (Canada, the United States and Mexico) and Oceania as single categories. Register country codes are mapped to them by name and by INE code range.
- **Single-age rates by region.** These combine the EU and the rest of Europe into "Europe outside Spain", because ECP switches from EU-28 to EU-27 groups in 2020–21. Oceania stays only inside the born-abroad total.

**Caveats flagged on the site:**
- Before 2007, the site shows only the share of births to **Foreign national** mothers (1996+).
- In 2025, nationality, birthplace and residence come from the Padrón.

## 9. Education (E1, E2)

- **Completed fertility and childlessness by education**, by birth year. The sources are the 1991 and 2011 censuses and the 2018 and 2025 surveys, for Spain-born women. Education is low / medium / high, measured at the census or survey date.
- **Mix vs within-level change.** The change in CCF between birth years is split into a change in the education mix and a change within each level (Kitagawa). It is a **Component**.
- **Education-mix Scenario.** The education mix of women born in 1945 is combined with the fertility of each level today. It is **Modelled**.
- **Caveat.** Education measured at age 45+ is treated as final.

## 10. The cheque-bebé (H5) and COVID (H6)

**The cheque-bebé is not on the site** since 11 December 2026. The analysis below stays in the pipeline.

### 10.1 Data and model

**Data.** Monthly conceptions for 2003–2013. Conception month = birth date − weeks of gestation. Where weeks are missing, birth month − 9 months is used.

**Model.** An interrupted time series on log monthly conceptions, with:
- calendar-month fixed effects
- a smooth trend
- a step for conceptions after the July 2007 announcement
- a step for conceptions that would have been born after the end of 2010, when the benefit ended

### 10.2 Robustness

- several windows (±12, 24 and 36 months)
- placebo dates
- excluding late 2008 onwards, which overlaps the economic crisis

**As built (9 December 2026).**
- **Windows.** The ±12-month windows have no trend term: with only one year either side, a trend and a step cannot be told apart once calendar months are controlled for.
- **Standard errors.** Newey–West, with a 12-month lag.
- **Result.** The introduction effect is positive in every specification. The cancellation is not robust, and one placebo (April 2012) is significant. So the figure uses the published estimates as the **Cause** (§10.3).

### 10.3 Benchmarks and how the result is labelled

Our estimates are compared with González (2013) and González & Trommlerová (2023):
- +3% at introduction
- −6% after cancellation

Both figures are from the 2023 paper, and both are changes in the **birth rate**, not in conceptions or in children per woman.

The result is labelled a **Cause** only if it is robust and consistent with those published estimates. Otherwise the figure shows our observed series with the published estimates as the **Cause**.

### 10.4 COVID

Seasonally adjusted monthly births from HFD STFF, compared with the 2017–2019 expectation. It is a descriptive note.

## 11. Uncertainty, suppression and validation

### 11.1 Surveys

- **Estimates and intervals.** Weighted estimates with 95% intervals.
  - If the microdata has stratum and cluster variables, intervals use design-based linearisation (R `survey`).
  - If not, they use weights-only linearisation, inflated by a design effect calibrated to INE's published sampling errors for comparable estimates.
- **Small cells.** Cells with fewer than 50 unweighted cases show "too few cases". Cells with 50–99 cases are drawn lighter and flagged as low precision.

### 11.2 Birth register

- No intervals.
- A group is shown only with at least 1,000 births and 10,000 woman-years at ages 15–49 in the year or pooled window. Otherwise it is merged into its parent group.

### 11.3 Validation gates (`validation/`)

Each check must pass before a figure is exported:

| Check | Tolerance |
|---|---|
| Our national birth counts vs INE published totals | Exact |
| Our TFR vs INE official (table 1407), 1975–2025 | ±0.01 |
| Our mean age at birth vs INE (table 1579) | ±0.05 years |
| Our order-specific TFR and TFR vs HFD, 1975–2023 | Differences documented |
| Survey weighted totals and key shares vs INE's published tables | ±0.5 points |
| Census family-size distributions vs CFE | Differences documented |
| Births by mother's region of birth vs INE table 58930 | ±0.1% (see below) |
| Share of births outside marriage vs INE table 1410 | ±0.05 points |
| Our cohort fertility at 45 (all women) vs HFD `ccfrVH`, born 1960–1978 | ±0.02 |
| Calibrated 2018 survey vs census 2011, women born 1962–66 pooled, each family size | ±3 points |

- **2025 survey** (17 December 2026). The 24 shares of women by age and number of children match INE's final table (annex, sheet 1) exactly.

First results (8 December 2026, `validation/summary.csv`). The build stops if any gate fails.
- Children per woman, overall and by order, matches INE in all 51 years (largest gap 0.008). Mean age at birth also matches in all 51 years (largest gap 0.007 years). This confirms the denominator in §2.2.
- Birth totals match INE exactly for 2009–2025, the years table 58930 covers. For 1975–2023, births to resident mothers are within one birth of HFD's counts every year.
- **Mother's birthplace.** INE's published table classes up to about 70 births a year in 2009–20 as Spain-born where the microdata says abroad. There is no gap from 2021 on. Births with birthplace not stated (66 in 2025) count as born abroad in INE's table, so the check compares "abroad or not stated".
- **HFD.** Children per woman is within 0.005 every year. Mean age at birth is within 0.015, except 1975: ours is 0.19 years above HFD and matches INE.
- **Cohorts and calibration** (9 December 2026). Our cohort fertility at 45 is within 0.008 of HFD's for all 19 birth years. The calibration back-test passes, with a largest pooled gap of 2.4 points (three or more children).

## 12. v2 methods (summary)

- **Projections.** Bayesian cohort completion in the style of Schmertmann et al. (2014), with "current rates continue" as a reference. Childlessness is anchored to the 2025 survey.
- **Partnership split.** Woman-years by age × **Partnership status** from survey union and birth histories (Spain-born). Kitagawa split into status mix and within-status rates. Partnership-mix **Scenario**.
- **Job and contract histories.** Discrete-time event-history models (logit on woman-years) for first and second births, with lagged employment, contract type, education enrolment and **Partnership status**. These are **Correlates**.
- **ECV panels.** A newborn appearing in a household between waves is related to the previous wave's income and housing tenure or cost. Weights for panel attrition. **Correlates**.
- **Both partners.** Census 2011 co-resident couples and survey partner variables.
- **Arrival.** Arrived before 15 vs at 15+: cumulative fertility by age, **Born abroad** women.
- **Register rates by education.** Rates for 2016–2023 (and later years once INE fills them in), with census or EPA denominators.

## 13. Known limitations, stated on the site

- **Birth order** is misclassified in some years and first births are over-reported. This is why register-based parity is not used for levels.
- **Censuses and surveys count survivors living in Spain at interview.** Restricting to Spain-born women removes most of the bias that migration would introduce. Mortality selection by age 45 is small.
- **Survey samples of men and of women born abroad are small.**
- **The births–cohort link** in §5.3 is approximate.
- **No causal claims** about housing, jobs or income come from our own data.
