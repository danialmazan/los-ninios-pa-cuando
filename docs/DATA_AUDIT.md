# Data feasibility audit (Phase 0)

Status: draft for sign-off, 8 December 2026. It applies the choices in [DECISIONS.md](DECISIONS.md) and uses the terms in [GLOSSARY.md](../GLOSSARY.md). The detailed evidence, with URLs and confidence levels, is in [docs/research/](research/).

**Feasibility key**
- **●** feasible with good quality
- **◐** feasible with real caveats: sample size, coverage or measurement
- **○** not feasible with available data

Evidence tiers are **Component**, **Correlate**, **Cause** and **Observed**/**Modelled**. Release is v1 (before Christmas), v2 (January, needs 2025 microdata or longer work) or out.

## 1. Sources

| Source | Used for | Coverage | Access | Status |
|---|---|---|---|---|
| HFD, all-data zip | Pre-1975 period figures; cohort measures; timing adjustment; cross-checks; peer countries | Spain period 1922–2023 (by order 1975–2023); cohorts 1907–2010 (completed to 1983); timing-adjusted 1976–2022; parity progression 1960–73 | Login (user) | **Have** (`data-raw/hfd/HFD.zip`, 8 Dec) |
| HFD STFF monthly series | COVID dip and recovery | Jan 2000 – Sep 2025 | Open CSV | To fetch |
| INE birth microdata (MNP nacimientos) | All own period figures: age, order, marital status, origin, education, month | 1975–2025; layouts change in 1980, 1996, 2007, 2016 | Open zips | To fetch |
| INE Indicadores Demográficos Básicos | Official headline; regional view | 1975–2025; Spanish/foreign split from 2002 | Open API | To fetch |
| INE population (ECP) | Denominators | Single age 1971+; 12 birth regions × single age 2002+ (table 56938); about 60 countries × 5-year age group (table 56937) | Open API/CSV | To fetch |
| Fertility survey microdata 1985, 1999, 2018 | Desires trend; family sizes; life histories | Universes differ (see §3) | Open zips | To fetch |
| Fertility survey 2025, provisional tables | Desires, reasons, intentions, assisted reproduction (nationality only) | 2025, national | Open PC-Axis | To fetch |
| Fertility survey 2025, final tables and microdata | Swap-in for v1 figures; v2 analyses | 2025 | Open | **Expected 17 Dec** |
| CFE database | Family sizes by education and origin, by birth year | Census 1991 (cohorts 1911–51), census 2011 (1931–71) | Open, CSV export | To fetch |
| Census microdata 1991, 2011 | Both partners (v2); CFE cross-check | Children ever born in 1991 and 2011 only | Open | v2 |
| Eurostat | Peers: children per woman, mean age | 1960–2024 (includes Greece) | Open API | To fetch |
| OECD Family Database | Peers: childlessness by birth year; policy context | Varies | Open Excel | To fetch |
| VID European Demographic Data Sheet 2026 | Benchmarks (e.g. timing- and parity-adjusted figure 1.27 in 2022) | 2022–24 | Open | To fetch |
| ECV longitudinal panels | Income and housing before a birth | 2008–2025 | Open | v2 |
| GGP harmonised histories; CIS 3475 | Only if needed for v2 | 2006; 2024 | Registration / unverified | Not now |

HFD peers present: Italy, Portugal, France, Germany, Sweden, Japan, South Korea. **Greece is not in HFD**, so Greece appears only in Eurostat-based peer charts.

## 2. Research questions × data availability

### A. The long view

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| A1 | How has **Children per woman** changed, 1922–2025? | HFD (1922–2023); INE official (1975–2025) | ● | Observed | v1 |
| A2 | How much of the fall in **Births** is fewer women of childbearing age, their age mix, or lower rates? | Births microdata + ECP | ● | Component | v1 |
| A3 | How much of the drop is **Later** (timing)? | HFD timing-adjusted 1976–2022; own Bongaarts–Feeney for 2023–25 from INE order-specific rates | ● | Modelled range | v1 |
| A4 | **Completed cohort fertility** by birth year | HFD (completed 1907–1983); censuses | ● | Observed | v1 |
| A5 | Children by each age for every birth year ("your birth year") | HFD cohort rates, cohorts to 2010 | ● | Observed | v1 |
| A6 | Will women born 1984–1990 catch up? | HFD cohort rates + 2025 survey | ◐ | Modelled | v2 |
| A7 | Spain among peers | Eurostat; HFD; OECD | ● | Observed | v1 |

### B. Family size and childlessness

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| B1 | Women with 0 / 1 / 2 / 3+ children by birth year ("100 women") | Censuses 1991 and 2011 (CFE, INE); surveys 1985, 1999, 2018, 2025 | ● cohorts to about 1980 | Observed | v1 |
| B2 | How much of the fall in completed fertility is **None** vs **Fewer**? | B1 | ● | Component | v1 |
| B3 | Progression 0→1, 1→2, 2→3 by birth year | B1; HFD 1960–73 only as cross-check (ADR 0002) | ● | Observed | v1 |
| B4 | Childless so far among women born 1984–1995 | 2025 survey; register first-birth rates are biased | ◐ | Observed | v1 |
| B5 | Men's childlessness | Surveys 2018 and 2025 (2,619 and 2,235 men, national only) | ◐ | Observed | v1 (secondary) |

### C. Age and timing

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| C1 | Age-specific rates, 1975–2025 | Births microdata + ECP; INE tables 1406, 29293 | ● | Observed | v1 |
| C2 | Mean age at first, second and third birth | INE 1579 (1975–2025); HFD | ● (first-birth over-reporting nudges age at first birth up) | Observed | v1 |
| C3 | Has the whole age distribution moved, or only the tails? Percentiles (10th, 50th, 90th) by birth order; split of the mean-age change by age group | Births microdata, using mother's birth month and year | ● | Component | v1 |
| C4 | Births to mothers under 20 and at 40+ | Births microdata | ● | Observed | v1 |
| C5 | Spacing between births | Survey birth histories. Register interval is for married mothers only before 2007 and degraded since 2015 | ◐ | Observed | v2 |
| C6 | Ideal vs actual age at first birth, and why it was missed | 2018 survey; 2025 final release ("delay or advance of motherhood") | ◐ | Reported | v1 if in the 17 Dec tables |

### D. Partnerships

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| D1 | **Births** outside marriage, 1975–2025 | INE 1410; births microdata | ● | Observed | v2 (cheap; could move to v1) |
| D2 | **Partnership status** by age over time | Surveys 1985–2025; censuses 2011 and 2021 (co-resident couples only) | ◐ | Observed | v2 |
| D3 | How much is the mix of partnership statuses vs fertility within each status? | 2018 and 2025 union and birth histories, Spain-born women | ◐ | Component | v2 |
| D4 | Women and men without a partner at 25–35 | Surveys; census 2021 | ◐ | Observed | v2 |

Cohabitation is about 80% missing in the register since electronic hospital registration began in October 2015. Partnership analysis is survey-only.

### E. Socioeconomic

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| E1 | Completed fertility and childlessness by education, by birth year | CFE (cohorts 1911–71); surveys 2018 and 2025 (to about 1980) | ● | Observed | v1 |
| E2 | How much is the education mix vs change within each level? | E1 | ● | Component | v1 |
| E3 | Period rates by education | Births microdata 2016–2023 + census or EPA denominators | ◐ (coverage jump in 2022; category jumps in 2018; 2024–25 blank) | Observed | v2, extended in v1.1 |
| E4 | Employment and contract type before a first or second birth | Survey job and union histories (event history) | ◐ | Correlate | v2 |
| E5 | Mothers' occupation and activity | Births microdata 2016–2023 (assigned from administrative data around the birth) | ◐ | Correlate | v2 |
| E6 | Household income and housing in the year before a birth | ECV four-year panels (panel attrition under-counts births) | ◐ | Correlate | v2 |
| E7 | Both partners' characteristics | Census 2011 co-resident couples; survey partner variables | ◐ | Correlate | v2 |

Housing, contract and income effects as a **Cause** exist only in the literature, much of it working papers (e.g. Chiocchio, Guner & Sánchez-Marcos 2026). If shown, they appear as cited causes with their status stated.

### F. Women born abroad

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| F1 | Share of **Births** to women **Born abroad**, 2007–2025 (to **Foreign national** mothers, 1996–2006) | Births microdata | ● | Observed | v1 |
| F2 | **Children per woman**, Spain-born vs born abroad, by region and main countries | Births microdata + ECP 56938 (single age) / 56937 (countries, 5-year ages) | ● | Observed | v1 |
| F3 | Contribution of women born abroad; "Spain-born only" | F2 | ● | Scenario | v1 |
| F4 | Is change among women born abroad convergence or a different country mix? | F2 (Kitagawa / Das Gupta) | ● | Component | v1 |
| F5 | Mean age at birth by origin | Births microdata | ● | Observed | v1 |
| F6 | Arrived before 15 vs at 15 or later | 2018 survey (362 vs 1,386 women); 2025 survey | ◐ | Correlate | v2 |
| F7 | Second generation | 2018 survey: 201 cases, 35% missing parent data | ○ | n/a | Out |

The 2025 register takes nationality and country of birth from the Padrón, a possible break. It is flagged in v1.

### G. Wanted vs had

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| G1 | **Desired number**, 1999 → 2018 → 2025 (1985 asked a different question; shown apart). **Ideal number** is not asked in the surveys from 1999 on: only CIS 3475 (2024) | Survey microdata 1985, 1999, 2018; 2025 tables (women 18–49) | ● desired / ○ ideal | Observed | v1 |
| G2 | **Gap** at 40+; outlook for younger women | 2018 microdata; 2025 tables or microdata | ● | Observed | v1 |
| G3 | **Reported reasons** | 2025 provisional tables; 2018 | ● | Reported | v1 |
| G4 | Women wanting no children (12.3% → 15.5%) | 2018, 2025 | ● | Observed | v1 |
| G5 | **Intended number** and intentions within 3 years | 2018, 2025 | ● | Observed | v1 if room |
| G6 | **Gap** by education and **Partnership status** | 2025 microdata (expected 17 Dec) or 2018 | ◐ | Correlate | v1 if microdata arrive, else v2 |
| G7 | Men's desires | 2025 tables for men | ● national | Observed | v1 (secondary) |
| G8 | Assisted reproduction | 2025 provisional tables | ● | Observed | v1 (note) |

### H. Decompositions, scenarios and the one cause

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| H1 | **Later** + **Fewer** + **None** | A3 + B2 | ● (Later as a range) | Component | v1 |
| H2 | **Births**: number of women vs age structure vs rates | A2 | ● | Component | v1 |
| H3 | Held-constant **Scenarios**: age pattern, education mix, Spain-born only | Above | ● | Scenario | v1 (final list after analysis) |
| H4 | Partnership-mix **Scenario** | D3 | ◐ | Scenario | v2 |
| H5 | Cheque-bebé: did conceptions rise after July 2007 and fall after the 2010 cancellation? | Births microdata 2005–2012: month of birth + weeks of gestation → month of conception | ● | Cause | v1 (second to cut) |
| H6 | COVID dip and recovery | HFD monthly series; births microdata | ● | Observed | v1 (note) |

### I. Regions and the reader

| # | Question | Sources | Feas. | Tier | Release |
|---|---|---|---|---|---|
| I1 | Regional view by autonomous community | INE 1443, 1580, 66268; births microdata | ● | Observed | v1 (first to cut) |
| I2 | "Your birth year" | A5, B1 | ● | Observed | v1 |
| I3 | Men's children per woman (period) | Births microdata (father's age, about 4% missing in 2025) + ECP men | ◐ | Observed | v2 (optional) |

## 3. Breaks to harmonise

1. **Birth-register layouts** change in 1980, 1996, 2007 and 2016. Age is rebuilt from the mother's birth date. Birth order uses `NUMHIJOS` → `NUMHIV` → `NUMHV` → `SORDENV`. Marital status goes from legitimacy (1975–79) to married yes/no (1980–2006) to legal status (2007+).
2. **Birth order quality.** Order is misclassified in 1975–79, 1986 and 2005–09, and first births are over-reported throughout. This is why family-size levels come from censuses and surveys (ADR 0002).
3. **Denominators.**
   - Our own rates use ECP 1971+ throughout.
   - INE's official series switched from intercensal 1 July estimates to annual-census averages in 2021.
   - Before trusting our breakdowns, we check that our national figure reproduces INE table 1407 within a stated tolerance.
4. **Republished microdata.** INE republished the 2016–2022 birth microdata on 24 July 2024. We use the current files and record checksums.
5. **2025 Padrón source** for nationality, birthplace and residence.
6. **Survey universes.** 1985 covers women 18–49; 1999 women 15–49; 2018 and 2025 women and men 18–55. Trends use women 18–49. The wording of the desired-number question has to be compared across editions before pooling.
7. **Education classifications.**
   - CFE uses 4 ISCED levels.
   - The surveys and the 2016+ register use CNED-2014; the 2007–15 register used its own 10 levels.
   - All are harmonised to low / medium / high.
8. **HFD ends in 2023** (timing adjustment in 2022). Later years are extended with our own computations from INE data.
9. **Censuses 2001 and 2021** have no children-ever-born question.

## 4. What the data cannot answer

- **Second generation:** too few cases, plus missing parent data.
- **Cohabitation from the birth register** since 2015.
- **Population-wide income and housing measured before births.** Only the ECV panels offer this, and they are small.
- **Our own causal estimates** for housing, contracts or income. Only cited literature.
- **The 1977 survey:** no microdata.
- **Regional analysis of correlates:** excluded by decision, not by data.

## 5. Small checks (resolved in Phase 1)

- **CFE.**
  - Data comes from a per-survey CSV in a JavaScript interface. There is no bulk download, and its terms restrict republishing the original tabulations.
  - We compute family sizes by education ourselves from INE census microdata, and use CFE only as a cross-check (methodology §2.4).
- **Question wording.**
  - 1999, 2018 and 2025 ask the same **Desired number** question; 1985 asks a hypothetical.
  - No survey from 1999 on asks the **Ideal number** (methodology §7).
- **2025 microdata.** Expected 17 Dec; checked on the day.
- **Cell sizes and intervals.** Set in methodology §11.

## Next

Phase 1 sets out the methodology and implementation plan: methods per question, the R pipeline (targets), web-export contract and v1 build steps.
