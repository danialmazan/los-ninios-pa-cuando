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
