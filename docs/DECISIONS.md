# Decisions

Agreed in the design interview of 8 December 2026. Terms in **bold** are defined in [GLOSSARY.md](../GLOSSARY.md). Research behind them is in [docs/research/](research/).

## Framing

- The central question is whether women are having children **Later**, **Fewer** or **None**, and which women. Every section says which of the three it explains.
- The three add up: the change in **Children per woman** = **Later** + the change in **Completed cohort fertility**, which splits into **None** and **Fewer**. The split is a **Component**. **Later** is shown as a range.
- The site opens with the familiar period figure and answers with cohorts. Moving from one to the other is part of the story.
- Women are the main focus. Men appear as a secondary view where the data allow: fathers' age, men's childlessness, men's desired number of children. These views move to v2 (outline sign-off, 9 December 2026).
- The story is national, with a light regional layer by autonomous community: **Children per woman**, mean age at birth, share of **Births** to women **Born abroad**. It is descriptive only, with no province level and no regional analysis of **Correlates**.
- International figures are context only, with a fixed set of peers: Italy, Portugal, Greece, France, Germany, Sweden, Japan, South Korea and the EU average. They cover the trend, childlessness by **Cohort**, mean age at first birth, and desired vs actual children.

## Evidence

- Every explanatory claim carries a visible tier: **Component**, **Correlate** or **Cause**. "Driver" is used only for a **Cause**.
- The project has one causal result of its own, the cheque-bebé. We estimate only the births side: conceptions by month around July 2007 and around the 2010 cancellation, adjusted for seasonality. Effects on abortions are cited from González (2013) and González & Trommlerová (2023). The COVID dip gets a descriptive note.
- **Scenarios** only hold something constant: an age pattern, a population mix, a **Cohort**'s family sizes, or Spain-born women only. The cheque-bebé is the only addition. No slider implies a cause (for example rents). The final list is chosen after the analysis.
- Every **Modelled** figure looks visibly different from **Observed** ones (dashed or hatched, and labelled) and traces to its source.
- Survey estimates show weighted, design-based intervals, and small cells show "too few cases". Register rates are shown without intervals. Rare countries of birth are grouped. The thresholds are set in the methodology.
- Work, income and housing are measured before the birth:
  - fertility survey life histories, with event-history models
  - ECV four-year panels, comparing a newborn with the household's income and housing the year before
  - current income and housing from the fertility survey, descriptive only and flagged for reverse causality
  - EPA is not used for fertility estimates

  All of these are **Correlates**.
- **Reported reasons** are shown as what women say, side by side with the measured **Correlates**.

## Sources and methods

- **Headline number.** The headline **Children per woman** is INE's official figure.
  - Period figures by birth order and subgroup for 1975–2025 are computed from INE birth microdata and ECP population, using HFD methods, and checked against HFD.
  - HFD supplies the years before 1975 and the cohort measures.
- **None and Fewer.** Levels come from the censuses (1991 and 2011) for women born up to 1966, and from the 2018 and 2025 fertility surveys for women born 1967 on. Survey levels are calibrated to the register's completed fertility and flagged **Modelled** (ADR 0002, amended 9 December 2026). HFD's register-based parity data are only a cross-check, because the register over-reports first births.
- **Time span.**
  - A long-run chart covers 1922–2025, with years before 1975 flagged as lower quality.
  - The detailed analysis covers 1975–2025.
  - Completed **Cohorts** are those born 1907–1983.
- **Projections** cover the 1984–1990 **Cohorts**. The method is Bayesian, in the style of Schmertmann et al., with a "current rates continue" line for reference. Childlessness is anchored to the 2025 survey. They come in v2.
- **Migration.**
  - Rates use country of birth only, 2007–2025.
  - Before 2007 the site shows only the share of **Births** to **Foreign national** mothers (1996+), labelled as nationality.
  - The break in 2025, when these variables start coming from the Padrón, is flagged.
  - Individual countries are shown where the population counts allow; the rest are grouped into regions.
  - The change among women **Born abroad** is split into country mix and change within each country. A "Spain-born only" **Scenario** is shown.
- **Arrival and second generation.** One broad comparison: women who arrived before age 15 vs at 15 or later. The second generation is left out, and the site says the data can't answer it reliably: the 2018 survey has 201 cases, and 35% of women have no data on their parents.
- **Partnerships.**
  - **Marital status** comes from the register: births outside marriage since 1975.
  - **Partnership status** (four categories) comes only from the surveys.
  - The split between how many women are in each partnership status and fertility within each status uses survey life histories of Spain-born women only.
- **Education.** The main view is **Completed cohort fertility** and childlessness by education across **Cohorts** (censuses, surveys, CFE). Register rates for 2016–2023 are a recent complement.
- **Both partners.** From the 2011 Census and the survey's partner variables; co-resident couples only.
- **Desires.** **Ideal number**, **Desired number**, **Intended number** and **Gap** are defined in the glossary. The **Gap** is final only for women aged 40 and over.
- **The "now" rule.** Any sentence or chart about the present uses the latest source. The 2018 survey appears only as an earlier point in a trend, or as the "before" in a 2018 → 2025 change. The 1985, 1999 and 2018 surveys are made comparable for a few indicators, using women aged 18–49.
- **Additional sources.**
  - Added: CFE, the HFD monthly series (STFF), Eurostat, the VID Data Sheet 2026 and the OECD Family Database.
  - Added only if needed: the GGP harmonised histories (Spain 2006) and CIS study 3475.
  - Not used: IPUMS and Eurostat's restricted microdata.
- **HFD access.** The user downloaded the full HFD zip on 2026-12-08 to `data-raw/hfd/HFD.zip` (SHA-256 `2eca6cf3…af52e`). It is never committed. The site credits HFD (CC BY 4.0) with the download date.

## Release

- **v1** is published before Christmas, with a target of Tuesday 22 December 2026. Contents:
  1. the familiar number, 1922–2025
  2. **Later**
  3. **None** and **Fewer** ("100 women" by **Cohort**)
  4. the education gap
  5. women **Born abroad**
  6. wanted vs had
  7. the cheque-bebé
  8. "your birth year"
  9. the regional view

  If time runs short, cut 9 first and then 7. v1 has no **Projections**. The order on the site is set in [OUTLINE.md](OUTLINE.md): the regional view sits after women **Born abroad**, and the cheque-bebé is its own chapter.
- **Fertility survey 2025.**
  - v1 is built on the provisional tables (29 Sep) and switches to the final tables on 17 Dec.
  - If the microdata arrive with the final tables, as INE says, v1 uses them only to improve figures already on the site: country of birth, childlessness by **Cohort**, and the **Gap** by education and **Partnership status**.
  - From the start, the survey code is written against the 2018 microdata layout.
  - INE published both on 17 December 2026. The pipeline uses the microdata, and the provisional tables are no longer used.
- **v2** (mid-to-late January 2027) adds:
  - the **Partnership status** split
  - job and contract histories
  - ECV income and housing
  - both partners
  - the arrival comparison
  - **Projections**
  - register rates by education
  - men's views (childlessness, desired number, fathers' age)
- **v1.1** follows when INE fills in education for 2024–25 births.
- **Schedule.** There is no day-by-day plan. Work proceeds step by step as the user is available, with a sign-off after each phase: feasibility → methodology and plan → findings → story and design → build.
- **Updates.** A one-command pipeline is refreshed by hand when INE publishes. The site shows a "data up to" date.

## Site

- **Language.** Spanish first: the site always opens in ES. The English translation is complete, including the methodology.
- **Title and address.** The brand "¿Y los niños pa' cuándo?" is not translated. The tagline, "Más tarde, menos o ninguno" / "Later, fewer or none", is not shown in the opening (11 December 2026). The address is `danielalmazan.com/los-ninios-pa-cuando/` (changed from `los-ninos-pa-cuando` on 11 December 2026).
- **Images for sharing.** The opening seal, with the latest children per woman in the middle, and no project name: the link preview and the catalogue already show it (12 December 2026). The share images (1200×630) carry the unit and year in each language. The catalogue cards (2000×1200, 960×576, 480×288) show only the number, in Spanish format, and keep it inside the middle 2:1 band, since the catalogue crops them. All are drawn from the exports by `npm run social`; a test fails if the data has moved on since.
- **Quality bar.** Visually stunning and led by charts, easy for the general public, and rich in data.
- **Visual rules.**
  - The headline states the finding, with notes placed directly on the chart.
  - Human-scale units such as "100 women".
  - One fixed colour for each family size: 0, 1, 2, 3+.
  - Animated transitions, with a fallback for reduced motion.
  - One idea per screen, with detail on demand.
- **Visual direction: "Libro de familia"** (chosen 10 December 2026 over "Parchís"; both are in `design/directions.html`). The site looks like the official family register, without its coat of arms or cover.
  - **Type.** Ibarra Real Nova for the title, headlines and large numbers. Commissioner for text and labels.
  - **Light and dark.** Light is the inside page, pale green paper with blue ink. Dark is the cover, blue with gold lines. The site opens in light; dark is the reader's choice (11 December 2026).
  - **Family sizes.** One, two and three or more are steps of one blue; none is stamp magenta, which is used for nothing else. In dark mode the blues run the other way, so three or more is always the step that stands out most.
  - **Observed, Modelled and missing.** **Observed** is solid ink, **Modelled** is lightly hatched or dashed, and missing data is an empty dashed field.
  - **"100 women".** One hundred register pages, with a line filled in for each child.
  - **Many years at once.** Every year is a fine line and the chosen year is bold. The opening seal is drawn from the same age curves.
  - **Born abroad.** Green, used for nothing else. It passes the colour-blind check against the blue and the magenta (11 December 2026).
  - **Regions.** A tile map, one square per region or autonomous city, so small regions count as much as large ones and no external map data is needed. Five fixed steps per measure, the same for every year: blue for children per woman, ochre for mothers' age, green for mothers born abroad.
  - **Later, Fewer, None.** Three form checkboxes under each headline mark what the figure explains. Wherever the three words appear, in texts and charts, each has its colour and its own underline (11 December 2026): ochre and an arrow for **Later**, the families' blue and three shortening bars for **Fewer**, magenta and a dotted line for **None**.
  - **The seal** lights up year by year, with that year's children per woman, on hover or tap. The highlight is the green of its lines, darker and thicker.
  - **The reader's year** is always the same dark green, in the field, on the axes and in the curves, and always written "1990 (tu año)"; on phones, the button that goes to it says only "Tu año".
  - **Born in Spain** is violet in the figures that compare it with **Born abroad** and with all women, which is ink. In the country chart, Spain is the first row, in bold and violet.
  - **Other countries** in F01 have a colour each (France blue, Sweden yellow, Greece light blue, Germany black, Japan white, Portugal red, Italy green, South Korea orange). Eight colours can't all be told apart by everyone, so each dot has an outline and its name.
  - **Other countries inside the chart.** Their names and lines are drawn over F01, each on its own line, so the chart keeps its width when they are switched on (11 December 2026).
  - **Line labels** are written in the colour of their line, with no dot beside them. The text colours are slightly darker than the lines, for contrast.
  - **Selectors** look like buttons: a row of joined buttons with the active one filled in (11 December 2026).
  - **Numbers aren't repeated** above a chart that already shows them. Nor are they listed under it, and a hint saying how to use a chart is only kept where the chart can't be used without it.
  - **Choosing on the chart.** Where a chart follows one value, such as the age in F07, the reader picks it by clicking or tapping the chart, with no play button or slider. The chart is a slider for the keyboard and screen readers.
  - **Line breaks.** Titles and subtitles run wider (34 and 80 characters) and are no longer balanced.
- **Personal entry point.** The reader's birth year is asked for (optionally) in the opening and carries through the **Cohort** charts. The article closes with a "Tu año" card for that birth year, shareable as an image.
  - **The card** (11 December 2026) is a register page: the year, its births and children per woman, its stroke on the seal, and a hundred women born that year. Up to 1980 (1973 before the 2025 survey) they are drawn by family size and compared with women born in 1940 (1940 itself, with 1980). From 1981 they are drawn with or without children, at the latest age with data, and compared with women born in 1960 at the same age. Before any year is typed it shows 1990 as an example.
  - After it, "Lo que aún no sabemos" lists what the data can't say: why, how younger women will end up, and men.
- **Chapter menu.** A three-bar button in the fixed bar opens a floating list of chapters (11 December 2026). The bar no longer shows their names.
- **Years to compare** (11 December 2026). Every figure follows the same order:
  1. A year the data choose: the last year at 2.1 children per woman (1980), or the first and last birth years with data at 35 (1960 and 1990).
  2. If the data don't choose one, a year ending in 0 or 5. Family sizes compare women born in 1940 and 1980, the last birth year with data since the 2025 survey (until 18 December 2026, 1970).
  3. The reader's year is the second comparison wherever it has data.

  Calendar-year figures (F01, F02, F03) all start from 1980. 2008, the last peak in births, stays in F02's text.
- **Wanted and had in one chart** (18 December 2026). F10 shows, for each survey, two stacked bars (wanted and had) over the two averages and the gap between them. A toggle shows the changes from one survey to the next. The reasons are folded under the chart. Both bars are the same women, Spain-born and aged 40–49, so the text quotes their averages and no longer those of all women aged 18–49.
- **F04 has no title** (18 December 2026). It opens with the box that explains why having children later lowers each year's figure.
- **Posts for LinkedIn and X** (18 December 2026). The seal drawn year by year, with each year's children per woman, in the light theme, the one the site opens in, like the link previews. The year and its stroke are in the dark green that lights up the seal on the site. One video, one GIF and one still per language, 4:5, from `npm run share`.
- **One row under each chart** (18 December 2026). On the left, "Sobre el gráfico" opens the evidence tier, whether the data are **Observed** or **Modelled**, the notes, the source and the table. On the right, a share icon opens four choices: share (the image, or the link where images can't be shared), download the PNG, download the CSV, and copy the link to the current view. Closed, the chart still marks **Modelled** values with hatching or dashes, and every saved image carries its tier, kind and source.
- **Phones save height for the charts** (18 December 2026). Every control sits on one row with its name in front, and the year and the play button are smaller than on a desktop.
  - In F05, the birth year, play and the two years to compare share a row. Pressing play scrolls until that row, the hundred pages and the counts are on screen together; the pages shrink on short screens so that they fit.
  - In F06, the two birth years read as one line, "Nacidas en 1940 vs nacidas en 1980". There is no room there for the button with the reader's year, so phones choose it in the lists; it is still marked on the chart.
- **Methodology page** (11 December 2026). One page per language, `/metodologia/` and `/en/methodology/`, linked from the menu, the footer and the end of the article. Its numbers come from `exports/web/v1/meta/methods.json`.
- **No cheque-bebé on the site** (11 December 2026). The user took out its chapter (F11). The analysis stays in the pipeline. With it goes the site's only **Cause**, so every figure is a **Component**, a **Correlate** or has no tier.
- **Site form.** A long-form article with normal scrolling and a chapter menu, not a scroll story ([ADR 0003](adr/0003-long-form-article-not-scroll-story.md)).
  - Each figure stands alone, with its own controls, step or play animations, URL state and share menu, and works in light and dark.
  - The frontend base is a_todo_gasto, plus the header and home crumb from the current guidelines.
  - A short scroll-driven opening may be tried in the visual directions, but it isn't required.
- The site follows [SITE_DESIGN_GUIDELINES.md](SITE_DESIGN_GUIDELINES.md).

## Tech and repository

- **Pipeline.** R 4.5.1 with renv and targets, following nos_representan: `data-raw/` is gitignored, and the web export is versioned, with provenance and size budgets.
- **Languages.** Internal docs, code and comments are in English. The site uses Spain Spanish and British English.
- **Repository.**
  - Public at `danialmazan/los-ninios-pa-cuando`, from `main`, since the user's go-ahead of 18 December 2026, with its own GitHub Pages workflow (the a_todo_gasto pattern). It is named `los-ninios-pa-cuando`, as the address.
  - **Publishing** (12 December 2026). On every push to `main`, the workflow checks the texts against the data, builds the site and runs the browser tests. It publishes only if all of them pass. It never runs the R pipeline: the exports are committed and only checked.
  - Raw and licence-restricted data are never committed.
