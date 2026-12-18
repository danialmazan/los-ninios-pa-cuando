# Outline (Phase 3a)

Signed off by Daniel on 9 December 2026, with the decisions at the end. It sets the chapter order, the opening, and each figure's headline written as a finding, in Spanish and English. The numbers come from [FINDINGS.md](FINDINGS.md). Each one is a token in `exports/web/v1/meta/tokens.json`; the token ids are listed per figure. Final copy is written in Phase 4c, and the headlines here are its starting point.

**How to read this outline**
- **Provisional:** marks text that may change after the 2025 survey microdata (17 December 2026).
- **Explains:** shows which of **Later**, **Fewer** or **None** a figure explains. This satisfies the rule that every section says which of the three it explains.

## Story in one paragraph

Spain registers less than half the births it did in 1976, and has been below 1.5 children per woman since 1987. Are women having children later, fewer, or none? Postponement is real, but it lowers the yearly figure only a little. Following women to the end of their childbearing years shows the main change: large families have almost disappeared (**Fewer**). More women are childless (**None**), and that share keeps growing among younger women. Two changes in who women are frame this: far more have degrees, and far more were born abroad. Neither is the main story. Women want fewer children than before, and still have fewer than they want. A cash benefit moved births by a few per cent.

## Chapter menu

| # | ES | EN | Figures |
|---|---|---|---|
| — | Apertura (no label in the menu) | Opening | — |
| 1 | La cifra | The number | F01, F02 |
| 2 | Más tarde | Later | F03, F04 |
| 3 | Menos o ninguno | Fewer or none | F05, F06, F07 |
| 4 | Quiénes y dónde | Who and where | F08, F09, F12 |
| 5 | Querer y tener | Wanting and having | F10 |
| — | ~~El cheque-bebé~~ | ~~The baby cheque~~ | F11, taken off the site on 11 December 2026 |
| — | Tu año | Your year | closing card |

Cut order if time runs short (DECISIONS): F12 first, then F11. Each can be removed without rewriting its chapter.

## Opening

- **Title:** ¿Y los niños pa' cuándo?
- **Tagline:** Más tarde, menos o ninguno / Later, fewer or none
- **Lede (ES):** Es la pregunta de todas las comidas familiares. En 2025 nacieron en España {births_latest} niños, menos de la mitad que en 1976, con {tfr_latest} hijos por mujer. ¿Las mujeres tienen los hijos más tarde, tienen menos o no tienen ninguno? Las tres cosas, pero sobre todo menos: desde las nacidas en 1940, las familias numerosas casi han desaparecido. Y cada vez más mujeres llegan a los 35 sin hijos.
- **Lede (EN):** It's the question asked at every family lunch. Spain registered {births_latest} births in 2025, fewer than half as many as in 1976, at {tfr_latest} children per woman. Are women having children later, having fewer, or having none? All three, but mostly fewer: since the women born in 1940, large families have almost disappeared. And more and more women reach 35 without children.
- **Birth-year input:**
  - ES: "¿En qué año naciste? Lo marcaremos en los gráficos." EN: "What year were you born? We'll mark it on the charts."
  - It's optional and kept in the URL. It's highlighted in F05–F08 and in the closing card.
- **Tokens:** births_latest, births_1976, births_latest_vs_1976, tfr_latest.
- **Provisional:** "cada vez más mujeres llegan a los 35 sin hijos" rests on women born up to 1973 (**Modelled**), the noisy 1974–82 points and the 2025 tables. It must be confirmed with the 2025 microdata (see F07).

## 1. La cifra / The number

**F01, the familiar number**
- **Headline:**
  - ES: España lleva desde 1987 por debajo de 1,5 hijos por mujer
  - EN: Spain has been below 1.5 children per woman since 1987
- **Dek:**
  - ES: En 2024 marcó su mínimo, 1,10. De los países con los que la comparamos, solo Corea del Sur tiene menos.
  - EN: It hit a record low of 1.10 in 2024. Of the countries we compare it with, only South Korea is lower.
- **Notes on the chart:**
  - the 1964 birth peak and the 1998 low (1.13)
  - the 2008 recovery (1.44)
  - the COVID dip (births about 15% below expected in December 2020 and January 2021)
  - the 2024 record low
  - years before 1975 shaded as lower quality
  - the peers toggle shows 2024, the latest year for all peers
- **Labels:** **Observed**. No evidence tier. **Explains:** sets the question.
- **Tokens:** tfr_below_1_5_since, tfr_min_value, tfr_min_year, tfr_1975, births_2008, peer_kr_2024, peer_jp_2024, peer_it_2024.

**F02, fewer women or fewer births?**
- **Headline:**
  - ES: La mitad de la caída de nacimientos desde 2008 se debe a cuántas mujeres hay y a su edad
  - EN: Half the fall in births since 2008 comes from how many women there are, and how old they are
- **Dek:**
  - ES: Hay menos mujeres de 15 a 49 años y son mayores. La otra mitad sí es que cada mujer tiene menos hijos.
  - EN: There are fewer women aged 15 to 49, and they are older. The other half is women having fewer children.
- **Default and preset views:** the default comparison is 2008 → 2025, with bars for women, age mix and rates. The preset 1976 → 2025 shows lower rates explaining the whole fall and more.
- **Labels:** **Component**. **Explains:** separates **Births** from children per woman.
- **Tokens:** births_drop_2008, births_drop_2008_women, births_drop_2008_agemix, births_drop_2008_rates.

**Bridge to chapter 2.** "Is it because women have them later?"

## 2. Más tarde / Later

**F03, age at birth**
- **Headline:**
  - ES: La edad al primer hijo ha subido de 24,0 a 32,6 años desde 1980
  - EN: The age at first birth has risen from 24.0 to 32.6 since 1980
- **Dek:**
  - ES: Es la edad mediana: la mitad de las madres primerizas es más joven y la otra mitad, mayor. Uno de cada diez bebés tiene ya una madre de 40 años o más; en 1980, tres de cada cien.
  - EN: This is the median: half of first-time mothers are younger, half older. One baby in ten now has a mother aged 40 or over; in 1980, three in a hundred.
- **Chart:** age curves that play from 1975 to 2025, with a birth-order selector. Notes mark the 40+ and under-20 shares.
- **Labels:** **Observed**. No evidence tier. **Explains:** **Later**.
- **Tokens:** median_age_first_1980, median_age_first_latest, median_age_first_rise, share_40plus_latest, share_40plus_1980, share_under20_latest.

**F04, how much is only timing**
- **Headline:**
  - ES: Sin el efecto del retraso, España seguiría por debajo de 1,3 hijos por mujer
  - EN: Without the effect of postponement, Spain would still be below 1.3 children per woman
- **Dek:**
  - ES: Tener los hijos más tarde rebaja la cifra de cada año. En los noventa la rebajó mucho; en 2022–2025, poco: la cifra ajustada queda entre 1,12 y 1,26.
  - EN: Having children later lowers each year's figure. In the nineties it lowered it a lot; in 2022–2025, only a little: the adjusted figure is between 1.12 and 1.26.
  - Changed on 11 December 2026, after sign-off: the signed-off dek said "only a little" for every year, but the chart shows a gap of 0.51 children per woman in 1991.
- **Chart:** step through the explanation. Show the band, not a line. Mark 2024–2025 as single-method years.
- **Labels:** **Modelled**, **Component**. **Explains:** **Later**, and shows it is not the main story.
- **Tokens:** adjusted_min_2022_latest, adjusted_max_2022_latest, later_2015_2019_low, later_2015_2019_high.

**Bridge to chapter 3.** "To see the rest, follow women to the end of their childbearing years."

## 3. Menos o ninguno / Fewer or none

**F05, 100 women**
- **Headline:**
  - ES: De cada 100 nacidas en 1940, 49 tuvieron tres hijos o más; de las nacidas en 1973, 8
  - EN: Of every 100 women born in 1940, 49 had three or more children; of those born in 1973, 8
- **Dek:**
  - ES: Tener dos hijos se volvió lo normal (48 de cada 100), y las que no tuvieron ninguno pasaron de 12 a 21.
  - EN: Two children became the norm (48 in 100), and the share with none rose from 12 to 21.
- **Chart:** birth-year slider and play; the reader's birth year is highlighted. From 1967 the bars are hatched as **Modelled**, with the unadjusted survey as the other edge of the range.
- **Labels:** **Observed** up to 1966, **Modelled** from 1967. No evidence tier. **Explains:** **Fewer** and **None**.
- **Tokens:** three_plus_1940, three_plus_1973, two_1973, childless_1940, childless_1973, childless_1966.
- **Provisional:** birth years 1974–80 are added from the 2025 microdata, and the headline's end year may move to 1980.

**F06, None or Fewer**
- **Headline:**
  - ES: Cuatro quintas partes de la caída se deben a familias más pequeñas, y una quinta parte a más mujeres sin hijos
  - EN: Four-fifths of the fall comes from smaller families, one-fifth from more women without children
- **Dek:**
  - ES: Las nacidas en 1973 tuvieron 1,17 hijos menos que las nacidas en 1940. Las mujeres sin hijos empiezan a pesar a partir de las nacidas en 1950.
  - EN: Women born in 1973 had 1.17 fewer children than those born in 1940. Childlessness starts to count from the women born in 1950 on.
- **Chart:** choose two birth years. A small diagram links the period figure to this split (**Later** + **Fewer** + **None**).
- **Labels:** **Component**, **Modelled** at the 1973 end. **Explains:** **Fewer** vs **None**.
- **Tokens:** ccf_1940, ccf_1973, ccf_drop_1940_1973, none_share_1940_1973, fewer_share_1940_1973.
- **Provisional:** like F05, it extends to 1980.

**F07, still childless at 35?**
- **Headline:**
  - ES: A los 35, casi cuatro de cada diez nacidas en 1973 no tenían hijos; a los 44, dos de cada diez
  - EN: At 35, nearly four in ten women born in 1973 had no children; by 44, two in ten
- **Dek:**
  - ES: Muchas fueron madres después de los 35; otras, no. De las nacidas en 1963, a los 35 no tenían hijos 24 de cada 100.
  - EN: Many became mothers after 35; others didn't. Among women born in 1963, 24 in 100 had no children at 35.
- **Chart:** age slider. Highlight the reader's birth year.
- **Labels:** **Modelled** up to 1973, **Observed** from 1974. No evidence tier. **Explains:** where **Later** turns into **None**.
- **Tokens:** childless_35_1963, childless_35_1973, childless_44_1973.
- **Provisional:**
  - The 2025 microdata add women born up to about 2000. The headline should then move to the youngest birth year with data at 35.
  - The jump in the 2025 tables (35–39: 28% → 40%) must be checked first (FINDINGS, surprise 2).

**Bridge to chapter 4.** "Which women have fewer, or none? Two changes frame it: many more now have higher education, and many more were born abroad."

## 4. Quiénes y dónde / Who and where

**F08, education**
- **Headline:**
  - ES: Entre las mujeres con estudios superiores no hay más sin hijos que antes; entre las que tienen menos estudios, sí
  - EN: Childlessness hasn't risen among women with higher education; it has among those with the least education
- **Dek:**
  - ES: En el total sí sube, sobre todo porque ahora hay muchas más mujeres con estudios superiores (del 5 % al 47 %), un grupo en el que siempre hubo más sin hijos: seis de los diez puntos de subida vienen de ese cambio. La diferencia de hijos entre niveles de estudios se ha reducido de 0,55 a 0,23.
  - EN: The total does rise, mostly because far more women now have higher education (from 5% to 47%), a group that always had more women without children: six of the ten points come from that shift. The gap in children between education levels has narrowed from 0.55 to 0.23.
- **Comparison and scenario:** compares women born 1941–45 with women born 1967–73. The **Scenario** toggle answers: with the 1941–45 education mix, 18% instead of 22% would be childless.
- **Labels:** **Correlate** for the levels by education; **Component** for the mix split; the **Scenario** is **Modelled**. **Explains:** which women, within **None** and **Fewer**.
- **Tokens:** high_edu_1941_1945, high_edu_1967_1973, childless_rise_edu_mix, childless_rise_total, childless_low_edu_1941_1945, childless_low_edu_1967_1973, childless_high_edu_1941_1945, childless_high_edu_1967_1973, edu_ccf_gap_1941_1945, edu_ccf_gap_1967_1973, edu_scenario_childless, edu_scenario_childless_actual.
- **Copy rule:** say "is linked to"; never "because of their education".

**F09, born abroad**
- **Headline:**
  - ES: Uno de cada tres bebés tiene madre nacida en el extranjero, pero eso apenas sube la cifra nacional: 0,01 hijos
  - EN: One baby in three has a mother born abroad, yet that barely lifts the national figure: by 0.01 children
- **Dek:**
  - ES: Las nacidas en el extranjero tienen 1,19 hijos por mujer, cerca del 1,09 de las nacidas en España. En 2007 tenían 1,70. La bajada se da entre las mujeres de casi todos los países de origen, no porque ahora vengan de otros.
  - EN: Women born abroad have 1.19 children per woman, close to the 1.09 of Spain-born women. In 2007 it was 1.70. The fall happened among women from nearly every country of origin, not because they now come from different ones.
- **Chart:** region and country selector. The "Spain-born only" **Scenario** is available. Flag the 2025 Padrón break. Before 2007 there is only the series of births to **Foreign national** mothers.
- **Labels:** **Observed**; **Component** for the contribution and the mix split. **Explains:** which women.
- **Tokens:** born_abroad_share_2007, born_abroad_share_latest, tfr_born_abroad_2007, tfr_born_abroad_latest, tfr_spain_born_latest, abroad_contribution_latest.

**F12, regions**
- **Headline:**
  - ES: Ninguna comunidad llega a 1,4 hijos por mujer, y cuatro están por debajo de 1
  - EN: No region reaches 1.4 children per woman, and four are below 1
- **Dek:**
  - ES: Murcia, 1,33; Canarias, 0,83. En Cataluña, casi la mitad de los nacimientos son de madres nacidas en el extranjero (46 %); en Extremadura, el 13 %.
  - EN: Murcia, 1.33; the Canary Islands, 0.83. In Catalonia, almost half of births are to mothers born abroad (46%); in Extremadura, 13%.
- **Labels:** **Observed**. Descriptive only. **Explains:** where.
- **Tokens:** regions_tfr_max, regions_tfr_min, regions_below_1, regions_abroad_share_max, regions_abroad_share_min.

**Bridge to chapter 5.** "Do women have the children they want?"

## 5. Querer y tener / Wanting and having

**F10, wanted vs had**
- **Headline:**
  - ES: Las mujeres quieren menos hijos que en 1999, y aun así tienen menos de los que quieren
  - EN: Women want fewer children than in 1999, and still have fewer than they want
- **Dek:**
  - ES: El número de hijos deseados ha bajado de 2,10 a 1,84. Entre las mujeres de 40 a 49 años, la diferencia entre los hijos que querían y los que tienen es de 0,51.
  - EN: The desired number of children has fallen from 2.10 to 1.84. Among women aged 40 to 49, the gap between the children they wanted and those they have is 0.51.
- **Reasons sub-figure:**
  - ES: La salud y la edad, y la conciliación: las razones que más dan
  - EN: Health and age, and work–life balance: the reasons women give most
  - It shows the 2025 shares (31%, 30%, money 13%), with 2018 as the "before".
- **Gap trend:** 0.40 in 1999 → 0.63 in 2018 (**Modelled**, Spain-born). The 2025 figure stands apart and is labelled not comparable until the microdata arrive.
- **Labels:** **Observed**; the **Gap** trend is **Modelled**. **Reported reasons** are shown as what women say, with no evidence tier. **Explains:** none of the three directly. It shows how wishes and outcomes compare.
- **Tokens:** desired_1999, desired_2018, desired_2025, gap40_1999, gap40_2018, gap40_latest, fewer_than_wanted_40_2018, reason_worklife_latest, reason_health_latest, reason_money_latest.
- **Provisional:**
  - All 2025 values come from the provisional tables until 17 December.
  - The outlook for women under 40 is shown only with 2025 data. A 2018-only outlook would break the "now" rule.

## 6. El cheque-bebé / The baby cheque

**F11**
- **Headline:**
  - ES: El cheque-bebé subió los nacimientos un 3 %; su retirada los bajó un 6 %
  - EN: The baby cheque raised births by 3%; withdrawing it cut them by 6%
- **Dek:**
  - ES: Según los estudios publicados (González, 2013; González y Trommlerová, 2023). Nuestros datos muestran la subida tras el anuncio de julio de 2007; la caída tras su retirada no se puede separar de la crisis.
  - EN: According to published studies (González, 2013; González and Trommlerová, 2023). Our data show the rise after the July 2007 announcement; the fall after its withdrawal can't be separated from the recession.
- **Chart:** steps from the announcement to the cancellation, with monthly conceptions and the fitted line.
- **Labels:** **Cause** (published estimates). Our series is **Observed** context. **Explains:** what one policy moved.
- **Tokens:** cheque_intro_published, cheque_cancel_published.
- **To do before copy (4c):**
  - Check that both papers' estimates refer to births (or conceptions), and word the headline to match.
  - Add Ley 35/2007 to the sources if the text mentions the €2,500 amount.

## Closing: Tu año / Your year

A card for the reader's birth year that can be shared as an image. It uses "women born the same year as you", so it works for any reader.
- **Born up to 1973:** completed family sizes (0/1/2/3+) and children per woman, from F05. **Modelled** from 1967.
- **Born 1974 on:** children so far at each age (from the register), against women born in 1960 at the same age, and childlessness at 35 where it is available.
- **Then a short "what we don't know yet":**
  - why women have fewer children: jobs, housing and partnerships, coming in v2;
  - how the women born in the 1980s will end up (**Projections**, v2);
  - men.
- **Last:** the methodology and sources link.

## Decisions at sign-off (9 December 2026)

1. **Birth-year input.** It is asked for in the opening, as an optional field, not first in F05.
2. **Men's views** (F07 and F10). They move to v2, to protect the 22 December date.
3. **F12 placement.** It stays inside "Quiénes y dónde", after F09, so the born-abroad share by region follows the national figure.
4. **F11.** It gets its own short chapter, because it holds the site's only **Cause**.
5. **Closing card "Tu año".** It is in v1. It reuses F05, F07 and register data, and gives the share image a personal hook.

## Text changes after sign-off

- **11 December 2026, F08 and the bridge to chapter 4:** "universitarias" and "women with degrees" became "mujeres con estudios superiores" and "women with higher education". The top level is ISCED 5+, which includes FP de grado superior: about a third of that group among women born 1967–73 (16.5 of 47.8 points in the 2018 survey).
- **11 December 2026, F09:** "dentro de cada país de origen" became "entre las mujeres de casi todos los países de origen". Of the 38 countries with data in both 2008–10 and 2023–25, children per woman fell in 37 and rose in Italy (0.72 to 0.78).
- **11 December 2026, after reading chapters 1–4 on the page.** The texts now live in `site/src/i18n.ts`; the drafts above are kept as signed off.
  - **Opening:** the question is its own paragraph, and births are compared with 1980 instead of 1976.
  - **F01:** the headline is about 2.1, the replacement level, instead of 1.5. A box explains why it is 2.1 and not 2. The other countries are dots on the same chart, in 2024, switched on with a button.
  - **F02:** the headline is about the fall since 1980. "Half the fall" is only true since 2008, so it moved to the subtitle. Each bar says what changed, and a note explains why the ages of women aged 15–49 matter.
  - **F04:** a box explains why having children later lowers each year's figure.
  - **F06:** the headline separates mothers having fewer children (81%) from more women having none (19%).
  - **F07:** the headline compares the oldest and youngest birth years with data at 35, 1960 and 1990.
  - **F08:** one figure with two panels, women without children by level of education and how many women have each level. Children per woman by education is only in the CSV.
  - **F09:** the tables of numbers are gone, since the charts carry them. Births are an area chart, by birthplace or nationality, in percentage or number.
  - **F12:** opens on Madrid. The map is the only way to choose a region.
  - **Bridge to chapter 4:** now a question about education and country of birth.
- **11 December 2026, F11:** the headline says "natalidad" and "birth rate", because the published effects are on the birth rate. The amount of the payment isn't mentioned, because the law that set it isn't among the sources.
- **11 December 2026, after reading all the chapters on the page:**
  - **Opening:** no tagline.
  - **F01:** a folded text explains how children per woman is calculated. The other countries are drawn inside the chart.
  - **F05 and F06:** the comparison is between women born in 1940 and 1970, not 1973. For F06 that gives −0.82 from mothers having fewer children (73%) and −0.30 from more women having none (27%), instead of −0.95 and −0.22 (81% and 19%). The two changes are two bullet points, and their numbers are inside the chart.
  - **F07:** the headline is a question, and the summary numbers above the chart are gone.
  - **F08:** the headline says the gap between education levels is closing, and the subtitle that the main driver is how many more women have higher education. The scenario and the note on causes are no longer under the chart; the methodology page says it.
  - **F09:** "apenas sube la media nacional (+0,01 hijos)". Spain is the first country in the list.
  - **F11:** the chapter is gone.
  - **Closing:** the "Tu año" card, then "Lo que aún no sabemos" and the link to the methodology page.
- **11 December 2026, second reading:**
  - **F01:** the box starts from what replacement means ("Para que cada generación sea tan numerosa como la anterior…").
  - **F02:** the subtitle no longer mentions 2008.
  - **F04:** "Incluso sin el efecto del retraso…". The subtitle gives the year in which the delay took most away (1991, 0.51) instead of the adjusted range since 2022; the text under the third step is gone.
  - **F05:** "solo 12".
  - **F07:** women born in 1980 at 45 instead of 44 (24 in both). The age is chosen on the chart.
  - **F08:** "frente al 5 % de 1941–1945".
  - **F09:** the two figures and the scenario under the chart are gone.
  - **F12:** the line chart has no caption; its lines are labelled.
- **18 December 2026, after publishing:**
  - **F02:** the line that gave the total fall between the two years is gone; the chart shows both totals.
  - **F06:** the two bullet points say "de 2,95 a 1,76" and "de 12 a 22 de cada 100", in the order in which it happened.
  - **F07:** "y a los 45, 24 de cada 100".
  - **Closing:** the chapter has no visible "Tu año" heading, since the card's own title says it. It stays in the menu and for screen readers.
