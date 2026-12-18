# Childlessness and family sizes from censuses and surveys, not the birth register

The Spanish birth register over-reports first births: by about 8–10% in 1980–95 and about 5% in other years, according to HFD's Spain documentation. Register-based childlessness therefore comes out implausibly low. The levels of **None** and **Fewer** come instead from questions asked to women directly: the 1991 and 2011 censuses (via CFE and INE microdata) and the 1985, 1999, 2018 and 2025 fertility surveys. HFD's register-based parity measures are kept only as a cross-check, and the bias is explained on the methodology page.

## Consequences

- The cohorts available for **None** and **Fewer** depend on census and survey years. Completed cohorts reach roughly those born in 1980, through the 2025 survey.
- Survey-based levels carry sampling intervals. Register-based parity figures never appear as levels.

## Amendment, 9 December 2026: survey levels calibrated to the register

Checking every source against the register's completed fertility, which birth-order errors do not affect, showed that the censuses agree with it and the surveys do not ([survey vs register](../research/survey_vs_register.md)). The 1999 survey overstates motherhood. The 2018 survey understates biological children among women aged 45–55, by about 0.2–0.3 children.

- **Born up to 1966:** levels come from the 1991 and 2011 censuses only. The 1999 survey is dropped from levels; the 1985 survey was never needed for them.
- **Born 1967 on:** levels come from the 2018 and 2025 surveys, with the weights of each birth year adjusted so that the mean number of biological children equals the register's completed fertility for Spain-born women. These shares are **Modelled** and shown as a range: the adjusted figure at one edge, the unadjusted survey figure at the other. On the site (11 December 2026) the figure shows the adjusted shares, and the unadjusted ones go in the methodology page.
- **Children counted:** always the woman's biological children, never INE's published "own or partner's children".

Rejected: showing the raw survey shares as **Observed** with a caveat (they disagree with the census by 7–9 points of childlessness where both exist), and stopping the series at women born in 1966 (it would leave out the generation the question is about).

## Amendment, 17 December 2026: the 2025 survey

- **Born 1970–1973:** both surveys are used together, each in proportion to its number of women, instead of the 2018 survey alone. For women born in 1970 the two surveys differ on childlessness (24% in 2018, 19% in 2025, both calibrated), and together they give 22%, the same as F07 at 45.
- **Born 1974–1980:** the 2025 survey, calibrated in the same way.

Rejected: using only one survey for 1970–1973 (it would keep half the sample and a standard error of about 2 points instead of 1.5).

## Amendment, 11 December 2026: childless by age, from the register adjusted to the 2011 census

F07 (still childless at each age) used the 2018 survey's birth histories, which stop at women born in 1982 at age 35 and have about 400 women per birth year. The register covers every birth up to 2025, so it can say how many women born in 1990 had no children at 35, but only once its over-reported first births are corrected.

- **What changes:** F07, and only F07, now uses first births from the register, cumulated by birth year for women born in Spain and multiplied by a factor per birth year: mothers in the 2011 census divided by mothers in the register on the census date. Women under 32 in 2011 take the mean factor of those born 1974–79 (0.971, between 0.966 and 0.975). Every value is **Modelled**. Unadjusted register parity is still never shown.
- **What stays:** completed family sizes (F05, F06, F08) come from censuses and surveys, as above.
- **Checks** (`validation/childless_register.csv`): against the 2011 census at 45, the mean difference is 0.1 points. Against the 2018 survey at 35, single birth years differ by up to about 5 points either way, and the mean by 0.3. The pipeline stops if any mean difference passes 2 points.
- **What it rests on:** that registers over-report first births among women born after 1979 about as much as among those born 1974–79. Without any correction, 50.7% of women born in 1990 had no children at 35; with it, 52.1%. "About half" holds either way.

Rejected: waiting for the 2025 survey microdata (it will be a check on this series, with a few hundred women per birth year, not a replacement), and INE's 2025 tables (five-year age groups only).

## Amendment, 18 December 2026: the 1999 survey's family sizes, matched to the 2011 census

F10 now shows the family sizes women aged 40–49 want and have, not only the averages. For 1999 the survey was calibrated on the average alone, which left 10 in 100 women without children; the 2011 census gives 14 for the same birth years, and F05 shows the census.

- **What changes:** in F10, the 1999 survey's weights reproduce the census's split of each birth year (1948–1959) into none, one, two and three or more. The **Gap** in 1999 goes from 0.40 to 0.41.
- **What stays:** the 2018 and 2025 surveys are still calibrated to the register's average, as there is no later census with this question. The 1999 survey is still not used for levels.

Rejected: showing the calibrated 1999 survey as it was, with a note. The same page would have given two childlessness figures, 4 points apart, for the same women.
