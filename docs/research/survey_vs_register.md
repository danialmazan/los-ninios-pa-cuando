# Children ever born: surveys and censuses against the register

Checked on 8 December 2026. The full table is in `validation/cohort_sources.csv`, built by the pipeline.

## What was compared

For women aged 45 or over at interview, by birth year, each source gives two numbers:

- **Completed fertility:** the weighted mean number of children born.
- **Childlessness:** the share with none.

Completed fertility is compared with the register's cohort fertility at age 45 (HFD `ccfrVH`). The register total does not depend on birth order, so the misreported first births ([ADR 0002](../adr/0002-childlessness-from-censuses-and-surveys.md)) do not affect it. The register covers births in Spain to every woman resident in Spain, so for cohorts with many immigrants a source that counts births abroad should come out slightly *above* it, never below.

## Results (all women, 5-year birth groups)

| Born | Register | Census 1991 | Census 2011 | Survey 1985 | Survey 1999 | Survey 2018 |
|---|---|---|---|---|---|---|
| 1935–39 | 2.65 | 2.63 / 12.6% | 2.55 / 14.9% | 2.76 / 11.9% | | |
| 1945–49 | 2.22–2.41 | 2.44 / 11.8% | 2.28 / 14.0% | | 2.40 / 5.6% | |
| 1950–54 | 2.07–2.09 | | 2.05 / 14.0% | | 2.35 / 6.5% | |
| 1960–64 | 1.65–1.68 | | 1.67 / 17.3% | | | 1.34 / 27.7% |
| 1965–69 | 1.55–1.58 | | 1.58 / 19.4% (1965–66) | | | 1.40 / 25.0% |
| 1970–73 | 1.44 | | | | | 1.38 / 26.0% |

Cells show completed fertility, then the childless share.

## Findings

- **The censuses track the register.** Census 2011 is within about 0.05 children for every birth year from 1945 to 1966. Census 1991 is within about 0.05 too.
- **The 1999 survey overstates motherhood at 45–49.**
  - Completed fertility is 0.25–0.3 above the register, and 6% are childless against 14% in the 2011 census for the same birth years.
  - Single women are under-represented: 4.4% of women aged 45–49 once weighted, 6.4% unweighted.
  - The weights make it worse. Unweighted completed fertility at 45–49 is 2.17, against 2.12 in the register.
- **The 2018 survey understates biological children among women aged 45–55.**
  - Mean biological children is flat at about 1.38 from age 40 to 55, while the register rises from 1.44 (born 1970–73) to 1.68 (born 1960–64).
  - Childlessness is 25–28%, against 17–19% in the 2011 census for the birth years both cover (1962–66).
  - Weights do not explain it: unweighted figures are the same.
- **INE's published 2018 figure (18.7% childless at 45–49) counts her own *or her partner's* children** (`NHIJOS`). We reproduce INE's table exactly with that variable. On biological children (`NHIJOBIO`), the same women are 25.9% childless. Partners' children are 8.5% of all children in the 2018 child table. The 19% in Esteve & Treviño (CED, *Perspectives Demogràfiques* 15, 2019) is the published figure.
- **The 2025 provisional tables** (20.3% childless at 45–49, mean 1.49) very probably use the same "own or partner's" definition. The microdata (expected 17 December 2026) will be needed for biological children.
- Not found: any 2021 census or ECEPOV-2021 tabulation of children ever born. Unverified, not ruled out.

## Decision and back-test (9 December 2026)

Agreed: censuses alone for women born up to 1966. For women born 1967 on, the 2018 and 2025 surveys are calibrated to the register's completed fertility for Spain-born women and shown as **Modelled**, with the unadjusted survey as the other edge of the range ([ADR 0002](../adr/0002-childlessness-from-censuses-and-surveys.md), METHODOLOGY §5.1).

Back-tests of the same calibration, where a census covers the same women:

- **2018 survey, born 1962–66.** Childlessness goes from 25.5% to 17.7%, against 18.5% in the 2011 census. Three or more children ends 2.4 points too high.
- **1999 survey, born 1949–54.** Childlessness only goes from 5–7% to 7–11%, against 13–14% in the census. Its bias sits almost entirely in childlessness, through under-represented single women, and tilting on the number of children spreads the correction across all family sizes. This is one more reason the 1999 survey is not used for levels.

The 2025 microdata should be checked the same way. Its youngest census overlap is the 2011 census, for women born up to 1966, who were 59–63 in 2025.
