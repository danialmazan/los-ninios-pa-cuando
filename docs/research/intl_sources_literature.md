# Spain fertility project: non-INE data sources and key literature

Fact-finding only; no design decisions. Compiled 2026-12-08.

**Confidence tags**
- **[H]**: I checked it this session on the primary or official page, PDF, API or Crossref record.
- **[M]**: Confirmed only through a secondary summary or search snippet, or only partly checked.
- **[L]**: From background knowledge, not re-checked. Treat as a lead.

Items I could not verify are marked **UNVERIFIED** and listed again in section C.

---

## PART A: Non-INE data sources

### A1. Human Fertility Database (HFD): Spain (`ESP`)

**Country page:** https://www.humanfertility.org/Country/Country?cntr=ESP (checked by fetching the raw HTML) [H]

**Last update:** 25.04.2025. The files sit under `.../ESP/20250425/`. [H]

**Documentation:** Devolder, Ortiz and Zeman, *HFD Documentation: Spain*, last updated 23 Apr 2025 by K. Zeman. https://www.humanfertility.org/File/GetDocumentFree/Docs/ESP/ESPcom.pdf [H]

**Coverage and file codes** (all [H]; the codes are what `readHFDweb(item=...)` expects):

| Series | Spain coverage | HFD item code(s) |
|---|---|---|
| Period live births, CBR, TFR, mean age at birth (MAB) and its SD, all orders | 1922–2023 | `totbirthsRR`, `cbrRR`, `tfrRR`, `mabRR`, `sdmabRR` |
| Same indicators by birth order | 1975–2023 | `...RRbo` (for example `tfrRRbo`, `mabRRbo`) |
| Period ASFR (year/age, Lexis triangles, year/cohort) | 1922–2023 | `asfrRR`, `asfrTR`, `asfrVV` |
| Period ASFR by birth order | 1975–2023 | `asfrRRbo`, `asfrTRbo`, `asfrVVbo` |
| Period cumulative fertility | 1922–2023; by order 1975–2023 | `cpfrRR`, `cpfrVV`, `cpfrRRbo`, `cpfrVVbo` |
| Female exposures (period, all orders) | 1922–2023 | `exposRR`, `exposTR`, `exposVV` |
| Cohort births, exposures, ASFR | cohorts 1867–2010; by order 1920–2010 | `birthsVH`, `exposVH`, `asfrVH`, `asfrVHbo` |
| Cohort cumulative fertility | 1907–2010; by order 1960–2010 | `ccfrVH`, `ccfrVHbo` |
| Completed cohort fertility | 1907–1983; by order 1960–1983 | `tfrVH`, `tfrVHbo` |
| Cohort MAB and SD | 1907–1983; by order 1960–1983 | `mabVH`, `mabVHbo`, `sdmabVH(bo)` |
| Parity progression ratios (cohort) | **1960–1973 only** | `pprVHbo` |
| Tempo-adjusted TFR (Bongaarts–Feeney), total and by order | **1976–2022** | `adjtfrRR`, `adjtfrRRbo` |
| Period fertility tables, HFD parity estimates: increment–decrement tables, **female exposure by parity**, **conditional (occurrence–exposure) rates by parity**, PATFR, table mean ages | **1991–2023** | `pft`, `exposRRpa`, `mi`, `patfr`, `pmab` |
| Same tables from census parity data | **1991 and 2011 only** | `pftc`, `exposRRpac`, `mic`, `patfrc`, `pmabc` |
| Cohort fertility tables (HFD parity estimates) | cohorts **1960–1998** | `cft` |
| Input data | births 1922–2023; births by month 1900–2023; women by age and parity 1991 and 2011 | `INPUT/ESPbirths.txt` and others |

**What is not available:**
- PPRs for all orders combined.
- Period or cohort female exposure split by birth order, except through the fertility tables.
- Census-based cohort fertility tables.
- Any adjTFR after 2022. [H]

**Answer to the parity question:** parity-specific exposures and occurrence–exposure rates **do exist for Spain**:
- period, 1991–2023 (HFD estimates);
- the census years 1991 and 2011;
- cohort fertility tables for 1960–1998. [H]

**Data-quality warnings** (ESPcom.pdf section 4.2, verbatim gist) [H]:
- Age-specific indicators before 1975 should be used with caution.
- Births were under-registered in the early 1980s, notably in Barcelona province. This was not corrected.
- Birth order was misclassified in 1975–79, 1986 and 2005–09.
- Throughout the period, first births are **systematically over-reported**: about 8–10% of "order-1" births in 1980–95 and about 5% otherwise. HFD corrected this using census own-children reconstructions benchmarked to the 1991 Census.
- Consequences:
  - The mean age at first birth is biased upward.
  - Parity-specific (conditional) rates are affected. HFD says the bias leads to "implausibly low estimates of childlessness".
  - The Bongaarts–Feeney adjTFR is expected to be relatively little affected.
- "All cohort fertility indicators for Spain, especially cohort childlessness, should be used cautiously."
- The Lexis-triangle classification is unreliable (a zig-zag pattern). HFD therefore redistributes births by age into triangles itself.
- The parity distribution comes from the 1991 and 2011 Census microdata (10% samples). The 2001 Census had no fertility question.

**Access, terms and citation:**
- Free registration is required, giving name and email (FAQ: https://www.humanfertility.org/Project/FAQ). [H]
- Data files are served through the logged-in `GetDocument` path, while documentation uses the open `GetDocumentFree` path. [H]
- HFD-computed data are under CC BY 4.0. Input data stay under the data providers' licences, and HFD asks users not to pass on copies (User Agreement: https://www.humanfertility.org/Data/UserAgreement). [H]
- Citation: "Human Fertility Database. Max Planck Institute for Demographic Research (Germany) and Vienna Institute of Demography (Austria). Available at www.humanfertility.org (data downloaded on [date])." [H]

**R access** (`HMDHFDplus` 2.0.8, CRAN, published 2025-10-03; https://cran.r-project.org/package=HMDHFDplus) [H]:
- `readHFDweb(CNTRY = "ESP", item = "adjtfrRR", username, password, fixup = TRUE, Update = NULL)`.
- The manual says: "You need to register for HFD to use this function". Credentials are passed as plain text ("Don't make this a sensitive password, as things aren't encrypted"). `userInput()` prompts for them interactively.
- `Update = "20250425"` pins a release.
- `readHFD()` reads files you have downloaded locally.

**HFD Short-Term Fertility Fluctuations (STFF)** (https://www.humanfertility.org/Data/STFF) [H]:
- Monthly births and monthly or annual TFR for Spain.
- Crude series: 01/2000–09/2025. Seasonally and calendar-adjusted series: 01/2012–09/2025.
- Page shows "Last update: 02-03-2026"; files are CC BY 4.0, CSV or XLSX.
- Download links appeared not to require login [M].
- Relevant for the COVID-19 analysis.

**Human Fertility Collection (HFC)** (https://www.fertilitydata.org/Country/Country?code=ESP):
- What it is: a supplement to HFD for data that do not meet HFD standards (surveys, reconstructions); comparability caveats apply. [H]
- Spain pooled files [H]:
  - ASFR and cumulative fertility on a standardised age scale, all orders 1922–2024; by order 1975–2024.
  - TFR and MAB 1922–2024; by order 1975–2024.
- Spain source files [H]:
  - Sardon/ODE 1940–2008.
  - Festy 1922–1970.
  - INE vital statistics 1975–2012, **including rates by nationality and mother's age**.
  - INE annual releases up to 2024.
  - HFD (downloaded 07.07.2026).
  - **Male fertility** 1975–2014 (Dudel and Klüsener).
- No login appeared necessary [M].
- In R, `HMDHFDplus` 2.0.8 exports `getHFCcountries()` and `HFCparse()`. Its help text mentions `readHFC()`/`readHFCweb()`, but those are **not in the 2.0.8 function index**. UNVERIFIED whether they still exist.

### A2. Cohort Fertility and Education (CFE) database (https://www.cfe-database.org/)

**Spain is included**, with two sources: **Census 1991** and **Census 2011** (from the site's country/source list, served by `zozlak.org/eurrep/database.php?action=list`). [H]

**Spain documentation:** Zeman, 26.5.2015. https://zozlak.org/eurrep/documentation/CFE_Spain.pdf [H]
- Source: INE 10% census microdata, weighted to the national total.
- Cohorts are one-year groups of women aged 40–80:
  - **1911–1951** from the 1991 Census;
  - **1931–1971** from the 2011 Census.
- **Origin**: born in Spain or born abroad.
- **Education**: ISCED-97 in 4 CFE categories (ISCED 0–2; 3C; 3A/B–4; 5–6), with the mapping of Spanish categories given.
- No unknown cohort, parity, origin or education in the microdata.
- The interface offered no sex grouping for Spain, so the data appear to cover women only [M].

**Indicators** (site overview) [H]:
- completed fertility rate (CFR);
- CFR by birth order;
- distribution by number of children ever born, including childless;
- PPRs;
- each for the total and by education (and by origin where available).
- Input counts are downloadable as CSV, e.g. https://zozlak.org/eurrep/Spain/Census%202011/raw. [H]

**Access, terms and citation** [H]:
- Free; no registration mentioned.
- Terms ask users to cite the database and not to redistribute copies.
- Citation: Zeman, K., Brzozowska, Z., Sobotka, T., Beaujouan, E., Matysiak, A. (2017). *Cohort Fertility and Education Database. Methods Protocol.* www.cfe-database.org.
- No R package exists; the `zozlak.org` endpoint is undocumented.

### A3. Eurostat (checked through the dissemination API and table of contents, 2026-12-08)

All [H] unless noted. Spain (`geo=ES`) coverage:

| Table | Content | ES years |
|---|---|---|
| `demo_find` | 12 indicators: TFR; mean age at childbirth and at 1st/2nd/3rd/4th+ birth; median age; % births by order; % births outside marriage | 1960–2024 |
| `demo_frate` | ASFR by single age | 1960–2024 |
| `demo_fordagec` | Live births by age and birth order (1, 2, 3, 4+, unknown) | 1975–2024, **missing 1976–79 and 1981–82** |
| `demo_fordager` | Same, by mother's year of birth (age reached) | as above |
| `demo_facbc` | Live births by age and **country of birth** of mother (reporting country / EU / non-EU / foreign) | 2007–2024 |
| `demo_faczc` | Live births by age and **citizenship** of mother | 2007–2024 |
| `demo_faeduc` | Live births by age and mother's education (ISCED 0–2 / 3–4 / 5–8) | 2007–2024, missing 2019 |
| `demo_faemplc` | Live births by age and mother's activity status | 2007–2024, missing 2019 |
| `demo_fagec` / `demo_fager` | Births by marital status | 1960–2024 |
| `demo_fmonth` | Monthly births | to 2025 |
| `demo_r_find2/3`, `demo_r_frate2` | Regional (NUTS2/3) indicators and ASFR | 1990/2013–2024 |
| Denominators: `demo_pjan` (age, sex), `demo_pjanedu` (age × education, 2007–2025), `migr_pop3ctb` / `migr_pop1ctz` (5-year age groups × country of birth / citizenship, 1998–2025) | | |
| `proj_25naasfr` | EUROPOP2025 fertility assumptions | 2025–2100 |

**No rates by origin:** the current table of contents has **no Eurostat table of fertility *rates* by mother's country of birth or citizenship**. Only birth counts exist; rates would have to be built from counts plus the `migr_pop*` denominators. Eurostat also publishes no adjTFR or cohort indicators. [H]

**R access:** `eurostat` package 4.1.1 (CRAN, 2026-09-24). [H]

**EU-LFS:**
- Relevance: the household grid allows own-children-type measures, and ad hoc modules on reconciliation of work and family ran in 2005, 2010 and 2018 (`lfso_18*` tables). [H/M]
- Bueno & García-Román (2021) used the Spanish LFS 2002–2018 for couples' fertility. [M]
- Requena (2022) used it for denominators by education. [H]

**EU-SILC:**
- Childbearing can be studied through household rosters.
- Greulich & Dasré (2017, *Demographic Research* 36(17):525–556, doi:10.4054/DemRes.2017.36.17) found that EU-SILC under-estimates fertility, mainly through panel attrition, with first births at ages 20–29 especially under-counted. They judge it usable with precautions. [M]
- González (2013) used EU-SILC 2008 for childcare hours. [H]

**EU microdata access** (https://ec.europa.eu/eurostat/web/microdata/overview) [H]:
- Scientific-use files need two steps:
  1. recognition of your organisation as a research entity (about 4 weeks);
  2. a research proposal (about 8–10 weeks).
- Data must be destroyed after the project ends.
- Public-use files (PUFs) exist for LFS and SILC for countries that consented, with information loss.
- Spain's own EPA microdata are INE products.

### A4. OECD Family Database

Files are listed at https://webfs.oecd.org/Els-com/Family_Database/ (directory listing checked). [H]

| Indicator | File date | Notes |
|---|---|---|
| SF2.1 Fertility rates | 1 Apr 2026 | |
| SF2.3 Age of mothers at childbirth and age-specific fertility | 10 Jun 2026 | |
| SF2.4 Share of births outside marriage | Oct 2025 | |
| **SF2.5 Childlessness** | PDF Oct 2024; XLSX Sep 2024 | see below |
| **SF2.2 Ideal and actual number of children** | **not in the current folder** | see below |
| PF1.1 Public spending on family benefits | XLSX 1 Oct 2025 | |
| PF1.3 Family cash benefits | Mar 2025 | |
| PF1.6 Spending by age of child | Sep 2026 | |
| PF2.1 Parental leave systems | Oct 2026 | |
| PF2.5 Trends in leave entitlements | Nov 2026 | |
| PF3.1 Spending on ECEC; PF3.2 Enrolment | 2026 | |
| LMF1.2 Maternal employment | Nov 2026 | |
| SF1.1 Family size | Dec 2025 | |

**SF2.5 Childlessness:**
- Definitive childlessness at ages 45–49 for cohorts up to 1975.
- Spain is among the countries with **above 20% permanent childlessness for the 1975 cohort**. For the "1955" point, Spain uses the 1960 cohort.
- The source is mainly HFD, so the HFD caveat on Spanish childlessness applies.
- [H] from the PDF text.

**SF2.2 Ideal and actual number of children:** an old PDF dated 17‑12‑2016 (2011 survey data) exists at https://oecd.org/els/family/sf_2_2-ideal-actual-number-children.pdf, and OECD lists the indicator as "under development". [M]

**R access:** The OECD Family Database is a set of Excel files, so `readxl` on the webfs URLs works. The `OECD` R package (0.2.5, 2021) predates OECD's 2024 move to a new SDMX API. UNVERIFIED whether it still works; `rsdmx` 0.6‑5 is current.

### A5. Generations and Gender Survey and European Social Survey

**GGS:**
- **Spain is not in GGS-II.** The GGS-II country table (26 countries, including Italy "in progress") does not list Spain: https://www.ggp-i.org/data/generations-and-gender-survey/ggs-round-2/ [H]
- Spain is also not among the GGS-I surveys [M].
- **However, Spain is in the GGP *Harmonized Histories*** (https://www.ggp-i.org/data/harmonized-histories/) [H]:
  - **"SFS 2006"**: 9,737 female respondents, harmonised by Adserà and Kubisch.
    - Fieldwork 17 Apr–31 May 2006; cohorts 1908–1991; 745 born abroad.
    - Documentation: https://www.ggp-i.org/wp-content/uploads/2020/02/HARMONIZED-HISTORIES-Spain12.6.2014.pdf [H]
    - The dates match CIS study 2639 (study date 17/04/2006), so this is very probably the CIS *Encuesta de Fecundidad, Familia y Valores 2006* [M].
  - **"SFS 2018"**: the INE 2018 Fertility Survey, 17,175 respondents (= 14,556 women + 2,619 men), harmonised by Mogi, Koops and Kubisch.
- Harmonized Histories provide standardised fertility and union histories plus background variables.
- Access: "freely available for scientific, non-commercial use"; register through the GGP Data Portal. [H]

**ESS "Timing of Life" modules:**
- **Round 3 (2006/07)** and a **repeat in Round 9 (2018/19)**.
- R9 authors: Billari, Hagestad, Liefbroer, Spéder, van Bavel, Settersten.
- R9 repeats a subset of R3 items and keeps the split-ballot design.
- Childbearing-related items:
  - occurrence and timing of a first child (`BTHCLD`, `NBTHCLD`, `FCLDBRN`, `YCLDBYR`);
  - ideal ages for life events;
  - "age too old to consider having more children" (`TOCHLD`);
  - approval of choosing never to have children, of having a child outside marriage, of full-time work with children under 3, and of divorce.
- Source: https://www.europeansocialsurvey.org/sites/default/files/2023-06/ESS9_timing_of_life_final_module_template.pdf [H]
- Spain took part in both rounds [M] (ESS participating-countries table; not checked row by row).
- Access: free, through the ESS Data Portal (https://ess.sikt.no). Whether registration is required: UNVERIFIED.
- The R package `essurvey` (1.0.8, 2022) predates the new portal. UNVERIFIED whether it still works.

### A6. Other Spanish microdata

**CIS (Centro de Investigaciones Sociológicas):**
- **Study 2639**, *Fecundidad y valores en la España del siglo XXI* (the "Encuesta de Fecundidad, Familia y Valores 2006", CIS/CSIC). Study date 17/04/2006; a data file of about 2.9 MB is listed. https://www.cis.es/en/surveys/fecundidad-y-valores-en-la-espana-del-siglo-xxi [H]
  - Sample of 9,737 women born 1908–1991, from the GGP documentation [H]. The CIS page itself shows no sample size.
  - Book: Delgado (ed.) 2007, *Encuesta de fecundidad, familia y valores 2006* (Opiniones y Actitudes 59). [M]
- **Study 2182**: *Encuesta de Fecundidad y Familia (FFS/ONU). Mujeres*, study date 6 Jun 1995. This is Spain's UNECE FFS round. [M]
- **Study 2121**: FFS men, ages 18–49 (study date 28/11/1994). https://www.cis.es/fr/etudes/encuesta-de-fecundidad-y-familia-ffs/onu-.-hombres [H]
- **Study 1990**: *Población y familia* (1992, ages 18+, UN agreement). [H]
- **Study 3475**: *Fecundidad, familia e infancia* (Sept 2024; ages 18+, both sexes, CATI; data file posted 13/08/2025). https://www.cis.es/en/surveys/fecundidad-familia-e-infancia [H]
  - Per the marginals (search snippet): about 5,742 interviews; mean ideal number of children 2.49; 58.9% of childless respondents would have wanted children. [M]
- CIS download conditions and whether registration is needed: UNVERIFIED (https://www.cis.es/en/conditions-reusing-cis-data).

**Encuesta Sociodemográfica 1991 (ESD-1991, INE):**
- Retrospective biographical survey; events are dated by year only, not month. [M]
- Microdata are listed at https://datos.gob.es/en/catalogo/ea0010587-encuesta-sociodemografica-1991-microdatos1 (ASCII plus record layout). [H]
- Recent use: Requena & Reher 2023, intergenerational fertility transmission, cohorts 1900–1946 (doi:10.1016/j.ehb.2023.101244). [H]
- Sample size and universe: UNVERIFIED.

**Encuesta Nacional de Inmigrantes 2007 (ENI-2007, INE):**
- About 15,500 foreign-born residents; fieldwork late 2006 to early 2007; anonymised microdata on the INE site. [M]
- Background: Reher & Requena, Real Instituto Elcano DT 49/2008.
- Includes migration and reproductive biographies; used by Castro-Martín & Rosero-Bixby (2011). [M]

**IPUMS International** (https://international.ipums.org/international-action/sample_details/country/es) [H]:
- Spain census samples:
  - 1981 (5%, 2,084,221 persons);
  - 1991 (5%, 1,931,458);
  - 2001 (5%, 2,039,274);
  - 2011 (10%, 4,107,465);
  - plus LFS 2005–2020.
- The children-ever-born variable **`CHBORN` exists for Spain only for 1981** (ever-married women aged 14+) and **1991** (women aged 12+, top-coded at 7+). The variable page does not list 2001 (no fertility question in that census) or 2011. [H]
- The 2011 fertility item is in INE's own census microdata (used by HFD and CFE). [H]
- Access [M]:
  - registration with application review;
  - research and educational use only;
  - no redistribution;
  - each team member licensed individually.
  - Terms: https://international.ipums.org/international/terms.shtml
- R: `ipumsr` 0.10.0 (CRAN). Whether its API supports IPUMS-I extracts: UNVERIFIED.

**Fertility surveys hosted outside INE:**
- 2006 and 2018 histories in GGP Harmonized Histories (above).
- **Encuesta Demográfica de Cataluña 2007** (Idescat): biographical, used by Devolder & Bueno (2011). [M]
- The 1977 Spain World Fertility Survey (6,222 interviews; GHDx metadata) has **no page found in the DHS WFS archive**. The country URL returned an error. UNVERIFIED whether its microdata are distributed anywhere.

### A7. Projections and comparison sources

**UN World Population Prospects:**
- **WPP 2024** (28th edition, July 2024) is the latest I could find. **No WPP 2026 release was found** as of 2026-12-08 [M]. https://www.un.org/development/desa/pd/world-population-prospects-2024
- R: `wpp2024` package (GitHub `PPgp/wpp2024`, v1.1‑3, not on CRAN). [H]
- The UN Data Portal API (`population.un.org/dataportalapi/api/v1`) reportedly needs a **bearer token requested by email**. [M] Secondary sources only.

**Wittgenstein Centre:**
- **WIC2023** projections: base year 2020, 2020–2100, 200 countries, by age, sex and education, under SSP scenarios. Education-specific fertility estimates updated. https://iiasa.ac.at/models-tools-data/ssp-2023 [M]
- Data in the WCDE v3 Data Explorer and on Zenodo (https://zenodo.org/records/7896627/latest). A sex-interchange bug in the education distribution for 37 countries was fixed in a later version, so check the version you use. [M]
- Reference: K.C. et al., IIASA WP‑24‑003.
- R: `wcde` 0.0.8.1 (CRAN, 2026‑09‑05). [H]
- Which Spain-specific fertility-by-education indicators WCDE exposes: UNVERIFIED.

**VID European Demographic Data Sheet 2026** (Zeman, Sobotka et al.; https://www.oeaw.ac.at/fileadmin/subsites/Institute/VID/IMG/Publications/Datasheet/DS2026/VID_DataSheet2026_print.pdf). Spain [H]:
- TFR 2024: **1.10** (change 2019–2024: −0.13).
- Tempo- and parity-adjusted **TFRp\* 2022: 1.27**.
- Mean age at first birth 2024: **31.5**.
- **Completed cohort fertility, cohort 1984: 1.37**.
- **Cohort childlessness, cohort 1984: 25%**.
- Text: Spain's TFR and TFRp\* "decreased sharply in tandem until the 1990s, underwent a partial recovery in the 2000s and stayed low and rather stable in the 2010s". Both fell in parallel in 2022–2025, and Spain saw a "slight upturn in fertility in 2025".
- Caveat: the 1984-cohort values come from women observed only to about age 40, so they are partly estimated.

---

## PART B: Key literature by theme

Full citations with DOIs; one-line findings. Citations were checked on Crossref unless noted.

### B1. Lowest-low fertility and postponement (Spain and Southern Europe)

- **Kohler, Billari & Ortega (2002).** "The emergence of lowest-low fertility in Europe during the 1990s." *PDR* 28(4):641–680. doi:10.1111/j.1728-4457.2002.00641.x
  - Defines lowest-low fertility (TFR ≤ 1.3). Spain and Italy were forerunners.
  - Explains it through postponement driven by economic uncertainty and returns to education, social-interaction effects and institutions. [H citation / L finding detail]
- **Billari & Kohler (2004).** "Patterns of low and lowest-low fertility in Europe." *Population Studies* 58(2):161–176. doi:10.1080/0032472042000213695
  - Lowest-low fertility goes with late home-leaving and postponement.
  - Cross-country correlations with family behaviour reversed. [H/L]
- **Castro Martín (1992).** "Delayed childbearing in contemporary Spain: trends and differentials." *EJP* 8(3):217–246. doi:10.1007/BF01797211
  - Early account of Spanish postponement and its educational differentials. [H/L]
- **Delgado, Meil & Zamora López (2008).** "Spain: Short on children and short on family policies." *Demographic Research* 19(27):1059–1104. doi:10.4054/DemRes.2008.19.27
  - Country overview linking very low and late fertility to a weak family-policy package. [H/L]
- **Goldstein, Sobotka & Jasilioniene (2009).** "The end of 'lowest-low' fertility?" *PDR* 35(4):663–699. doi:10.1111/j.1728-4457.2009.00304.x
  - The 2000s recovery: Spain left the TFR ≤ 1.3 group as tempo effects eased. [H/L]
- **Sobotka, Skirbekk & Philipov (2011).** *PDR* 37(2):267–306. doi:10.1111/j.1728-4457.2011.00411.x
- **Goldstein et al. (2013).** *Demographic Research* 29(4):85–104. doi:10.4054/DemRes.2013.29.4
  - Both papers: the Great Recession ended the TFR recovery, with Southern Europe (including Spain) hit hard. [H/L]
- **Lozano, Esteve, Boertien, Mogi & Cui (2024).** "Lowest low fertility in Spain: insights from the 2018 Spanish Fertility Survey." *Demographic Research* 51(19):625–636. doi:10.4054/DemRes.2024.51.19
  - Having a stable partner at ages 25–35 is key to the transition to parenthood.
  - Work–family conflict and lack of money are the main reasons people give for not reaching their desired number of children. [H]
  - Earlier preprint: "Three decades of lowest-low fertility in Spain, 1991–2018", SocArXiv doi:10.31235/osf.io/45j23.
- **Beaujouan (2020).** "Latest-late fertility? Decline and resurgence of late parenthood across the low-fertility countries." *PDR* 46(2):219–247. doi:10.1111/padr.12334
  - Comparative trends in births at ages 40+. [H citation]
- **Funcas, *Focus on Spanish Society* (May 2026).** "Beyond the TFR: Spain in the European low-fertility context." https://www.funcas.es/wp-content/uploads/2026/05/2605-Focus.pdf
  - Using HFD `adjtfrRR`, Spain's relative position improves slightly after tempo adjustment but its fertility remains very low. [H]

### B2. Tempo adjustment methods and recent Spanish adjTFR

- **Bongaarts & Feeney (1998).** "On the quantum and tempo of fertility." *PDR* 24(2):271–291. doi:10.2307/2807974
  - Order-specific adjustment: adjTFR_i = TFR_i / (1 − r_i), where r_i is the annual change in mean age at birth. [H]
- **Kohler & Ortega (2002a).** "Tempo-adjusted period parity progression measures, fertility postponement and completed cohort fertility." *Demographic Research* 6(6):91–144. doi:10.4054/DemRes.2002.6.6
  - Extends the adjustment to parity-progression (PATFR) measures, allowing for parity composition and changes in variance. [H]
- **Kohler & Ortega (2002b).** "Tempo-adjusted period parity progression measures: assessing the implications of delayed childbearing for cohort fertility in Sweden, the Netherlands and Spain." *Demographic Research* 6(7):145–190. doi:10.4054/DemRes.2002.6.7
  - Applies the method to Spain. [H citation / L detail]
- **Bongaarts & Sobotka (2012).** "A demographic explanation for the recent rise in European fertility." *PDR* 38(1):83–120. doi:10.1111/j.1728-4457.2012.00473.x
  - Introduces the tempo- and parity-adjusted **TFRp\***.
  - Much of the 2000s TFR rise reflected a fading tempo effect. [H]
- **Sobotka & Lutz (2011).** "Misleading policy messages derived from the period TFR: should we stop using it?" *Comparative Population Studies* 35(3). doi:10.12765/CPoS-2010-15 [H]
- **Recent Spanish estimates:**
  - HFD `adjtfrRR`/`adjtfrRRbo`, 1976–2022 [H]. The numbers were not retrieved because download needs login.
  - VID 2026: **TFRp\* 2022 = 1.27**, against TFR 2024 = 1.10 [H].
  - Requena (2022) computes tempo-adjusted rates by education [H].
  - HFD notes that the Spanish birth-order misclassification should matter little for Bongaarts–Feeney adjustment. It complicates parity-conditional measures such as PATFR more. [H]

### B3. Childlessness and parity

- **Esteve, Devolder & Domingo (2016).** "Childlessness in Spain: tick tock, tick tock, tick tock!" *Perspectives Demogràfiques* 1. doi:10.46710/ced.pd.eng.1 (Spanish: doi:10.46710/ced.pd.esp.1). Based on INE vital statistics plus censuses. [H]
  - Completed fertility fell from 3.15 (cohort 1900) to 1.49 (cohort 1969).
  - Childlessness bottomed at 11.8% (cohort 1944).
  - About 25–30% of women born in the late 1970s are projected to be childless.
  - The fall from 2.03 (1952) to 1.49 (1969) is "mainly explained by increased childlessness".
- **Reher & Requena (2019).** "Childlessness in twentieth-century Spain: a cohort analysis for women born 1920–1969." *EJP* 35(1):133–160. doi:10.1007/s10680-018-9471-7
  - 2011 Census microdata; logistic regression with regression-based decomposition.
  - A U-shaped cohort pattern.
  - The traditional link between childlessness and marital status and education reversed. [H]
- **González & Jurado-Guerrero (2006).** "Remaining childless in affluent economies: a comparison of France, West Germany, Italy and Spain, 1994–2001." *EJP* 22(4):317–352. doi:10.1007/s10680-006-9000-y
  - Where child costs are high (Spain, Italy), motherhood is more likely with a stable, high-income position or a male-breadwinner partnership.
  - In France, motherhood occurs within dual-earner couples. [M]
  - Data source likely the ECHP [L].
- **Seiz (2013).** "Voluntary childlessness in Southern Europe: the case of Spain." *Population Review* 52(1):110–128. doi:10.1353/prv.2013.0006
  - Socioeconomic costs of parenthood, delayed independence and union formation, and work–family attitudes shape chosen childlessness.
  - Raises the question of where "chosen" ends and "accepted" childlessness begins. [M]
- **Martín-García & Baizán (2006).** "The impact of the type of education and of educational enrolment on first births." *ESR* 22(3):259–275. doi:10.1093/esr/jci056
- **Martín-García (2009).** "'Bring men back in': a re-examination of the impact of type of education and educational enrolment on first births in Spain." *ESR* 25(2):199–213. doi:10.1093/esr/jcn041
  - Both papers: enrolment and field of education matter for timing; the partner's education matters too. [H citation / L detail]
  - Crossref lists only Martín-García for the 2006 paper. That it is co-authored with Baizán: [L].
- **Castro-Martín & Martín-García (2013).** "Fecundidad bajo mínimos en España: pocos hijos, a edades tardías y por debajo de las aspiraciones reproductivas." In Esping-Andersen (ed.), *El déficit de natalidad en Europa*, Obra Social "la Caixa".
  - Cited by González-Ferrer et al. (2017) for the claim that low progression to second births has traditionally explained Spain's very low fertility. [L] Exact title and pages UNVERIFIED.
- **Compans, Beaujouan & Suero García (2023).** "Transitions to second birth and birth intervals in France and Spain: time squeeze or social norms?" *CPoS* 48. doi:10.12765/cpos-2023-13
  - Highly educated Spanish women progress to a second birth more often than the less educated. [M]
- **Zeman, Beaujouan, Brzozowska & Sobotka (2018).** "Cohort fertility decline in low fertility countries: decomposition using parity progression ratios." *Demographic Research* 38(25):651–690. doi:10.4054/DemRes.2018.38.25
  - 32 countries including Spain; cohorts 1940–1970.
  - For the 1955–1970 cohorts, falling first-birth progression (that is, rising childlessness) drove the decline in Southern Europe. [H]
- **Requena & Reher (2025).** "Cohort fertility differences between men and women in a developed population: evidence from Spain." *Population Studies* 80(2):239–256. doi:10.1080/00324728.2025.2573930
  - Citation verified; findings UNVERIFIED.
- **Data notes:**
  - HFD PPRs for Spain exist only for cohorts 1960–1973, and HFD's cohort childlessness is flagged.
  - CFE gives census-based parity distributions and PPRs for cohorts 1911–1971.
  - VID 2026 gives 25% childlessness for the 1984 cohort.

### B4. Education and fertility in Spain

- **Requena (2022).** "Spain's persistent negative educational gradient in fertility." *EJP* 38(1):1–13. doi:10.1007/s10680-021-09599-9
  - Birth registrations 2007–2017 (about 5 million births) with LFS denominators.
  - The gradient persisted and probably widened: the ratio of low- to high-education TFR went from 1.79 to 2.15. It also shows in timing and childlessness. [H]
- **Nisén, Klüsener et al. (2021).** "Educational differences in cohort fertility across sub-national regions in Europe." *EJP* 37(1):263–295. doi:10.1007/s10680-020-09562-0
  - 15 countries including Spain (Census 2011, cohorts 1966–70, Canary Islands excluded).
  - Spain's CFR: high education 1.34, medium 1.48, low 1.71. These figures are from the working-paper table, doi:10.4054/MPIDR-WP-2019-018.
  - Gradients are steeper in less-developed regions. [H]
- **Beaujouan, Brzozowska & Zeman (2016).** "The limited effect of increasing educational attainment on childlessness trends in twentieth-century Europe, women born 1916–65." *Population Studies* 70(3):275–291. doi:10.1080/00324728.2016.1206210
  - Shifts in educational composition explain little of the childlessness trends. [H citation / M finding]
  - Whether Spain is included: UNVERIFIED (probably, through CFE).
- **Bueno & García-Román (2021).** "Rethinking couples' fertility in Spain: do partners' relative education, employment, and job stability matter?" *ESR* 37(4):571–587. doi:10.1093/esr/jcaa070
  - Spanish LFS 2002–2018.
  - Highly educated homogamous couples are more likely to have a child.
  - In mixed couples the woman's job stability matters more than the man's.
  - Dual-earner couples are more likely to be parents than couples hit by unemployment. [M]
- **Adserà (2011).** "The interplay of employment uncertainty and education in explaining second births in Europe." *Demographic Research* 25(16):513–544. doi:10.4054/DemRes.2011.25.16 [H citation / L detail]
- **Data:** CFE (Spain 1991/2011 by ISCED); Eurostat `demo_faeduc` with `demo_pjanedu` (2007–2024).

### B5. Employment insecurity, temporary contracts, unemployment

- **Ahn & Mira (2001).** "Job bust, baby bust? Evidence from Spain." *J Population Economics* 14(3):505–521. doi:10.1007/s001480100093
  - Men's non-employment and unemployment delay marriage and births in Spain. [H citation / L detail]
- **Adserà (2004).** "Changing fertility rates in developed countries. The impact of labor market institutions." *JPopE* 17(1):17–43. doi:10.1007/s00148-003-0166-x
  - High and persistent unemployment, and labour-market institutions, are associated with lower fertility across OECD countries. [H/L]
- **Adserà (2005).** "Vanishing children: from high unemployment to low fertility in developed countries." *AER P&P* 95(2):189–193. doi:10.1257/000282805774669763 [H]
- **Adserà (2011).** "Where are the babies? Labor market conditions and fertility in Europe." *EJP* 27(1):1–32. doi:10.1007/s10680-010-9222-x
  - ECHP data: unemployment delays first and second births, especially in Southern Europe. [H/L]
- **de la Rica & Iza (2005).** "Career planning in Spain: do fixed-term contracts delay marriage and parenthood?" *Review of Economics of the Household* 3(1):49–73. doi:10.1007/s11150-004-0979-8
  - Fixed-term contracts delay marriage (men) and motherhood (women). [H citation / L detail]
- **Gutiérrez-Domènech (2008).** "The impact of the labour market on the timing of marriage and births in Spain." *JPopE* 21(1):83–110. doi:10.1007/s00148-005-0041-z [H citation]
- **Auer & Danzer (2016).** "Fixed-term employment and fertility: evidence from German micro data." *CESifo Economic Studies* 62(4):595–623. doi:10.1093/cesifo/ifv014
  - **Germany (SOEP), not Spain.** [H]
- **Lopes (2020).** "Job security and fertility decisions." SSRN doi:10.2139/ssrn.3543204
  - **Portugal**: the 2003 reform that automatically converted fixed-term contracts at their legal limit reduced the number of childless women by 8.3%. Not Spain. [M]
- **Nieto (2022).** "Can subsidies to permanent employment change fertility decisions?" *Labour Economics* 78:102219. doi:10.1016/j.labeco.2022.102219
  - Regional subsidies to open-ended contracts in Spain (1997–2004) raised births. [M]
- **Guner, Kaya & Sánchez-Marcos (2024).** "Labor market institutions and fertility." *International Economic Review* 65(3):1551–1587. doi:10.1111/iere.12708
  - Spanish Social Security records: temporary contracts are linked to a lower first-birth probability.
  - Model: removing labour-market duality or split-shift schedules raises fertility. [M]
- **Martínez-Jiménez & Vall Castelló (2023).** "Temporary employment, fertility and health at birth." SSRN doi:10.2139/ssrn.4390250
  - Uses the 1984 liberalisation of fixed-term contracts as a natural experiment. Working paper. [M]
- **Bueno & Brinton (2019).** "Gender egalitarianism, perceived economic insecurity, and fertility intentions in Spain: a qualitative analysis." *Population Studies* 73(2):247–260. doi:10.1080/00324728.2019.1604979 [H]
- **Baizán (2020).** "Linking social class inequalities, labor market status, and fertility: an empirical investigation of second births." *Advances in Life Course Research* 46:100377. doi:10.1016/j.alcr.2020.100377
  - Social class has a positive effect on second births. [M] Whether the data are Spanish: UNVERIFIED.
- No peer-reviewed study of the **2022 Spanish labour reform's** effect on fertility was found. [M]

### B6. Housing costs

- **Chiocchio, Guner & Sánchez-Marcos (2026).** "Priced out of parenthood: housing costs, household formation, and fertility in Spain." CEPR DP22108. https://cepr.org/publications/dp22108
  - Municipal panel; instrument combining national price shocks with local supply constraints.
  - A 10% rise in house prices lowers birth rates by about 3% (ages 20–34) and about 2% (35–39), and marriage rates by about 5% and 11%.
  - Higher prices account for roughly half of the 2014–2022 decline in the implied TFR of the typical municipality.
  - A 2018 homeownership subsidy for municipalities under 5,000 people raised births about 5% in 2021–22.
  - Working paper, not peer-reviewed. [M]
- **Díaz-Fernández, Llorente-Marrón & Méndez-Rodríguez (2019).** "Interrelation between births and the housing market: a cointegration analysis for the Spanish case." *Population, Space and Place* 25(2):e2172. doi:10.1002/psp.2172
  - Two-way long-run links between the housing cycle and births, 1986–2014. [M]
- **González-Val (2022).** "House prices and marriage in Spain." *Sustainability* 14(5):2848. doi:10.3390/su14052848
  - House prices have a significant negative effect on marriage. [M]
- **Mulder & Billari (2010).** "Homeownership regimes and low fertility." *Housing Studies* 25(4):527–541. doi:10.1080/02673031003711469
  - The Southern European regime of high ownership with hard access is associated with lowest-low fertility. [H citation / L detail]

### B7. Immigrant fertility

- **Roig Vila & Castro-Martín (2007).** "Childbearing patterns of foreign women in a new immigration country: the case of Spain." *Population* (English ed.) 62(3):351–380. doi:10.3917/pope.703.0351
  - Fertility gaps are largely explained by age and education composition; evidence fits both the adaptation and disruption hypotheses. [M]
  - Spain 2002: TFR 1.27 for all women vs 1.19 for nationals, a **net effect of +0.08**; foreign TFR 2.12 (as tabulated in Sobotka 2008). [H]
- **Castro Martín & Rosero-Bixby (2011).** "Maternidades y fronteras. La fecundidad de las mujeres inmigrantes en España." *Revista Internacional de Sociología* 69(M1):105–138. doi:10.3989/ris.2011.iM1.388. Uses ENI-2007 biographies. [M]
  - Immigrants' fertility differs little in level but a lot in timing.
  - African-born women: TFR about 3.5 in 2004–06.
  - Immigrants contributed 6.6% of Spain's TFR.
  - Fertility is very low in the year before migrating, with an arrival peak among African women.
- **Devolder & Bueno (2011).** "Interacciones entre fecundidad y migración: un estudio de las personas nacidas en el extranjero y residentes en Cataluña en 2007." *Documents d'Anàlisi Geogràfica* 57(3):441–467. doi:10.5565/rev/dag.244
  - Catalan Demographic Survey 2007.
  - Identifies pre-migration effects (causal, interruption) and post-migration effects (arrival, adaptation). [M]
- **Sobotka (2008).** "The rising importance of migrants for childbearing in Europe." *Demographic Research* 19(9):225–248. doi:10.4054/DemRes.2008.19.9 [H]
  - Births to foreign-national mothers in Spain rose from 3% (1996) to 16% (2006).
  - It cites a Spanish TFR decomposition for 1996–2004/05: native rates +0.125, foreign share +0.08, foreign TFR decline −0.04.
- **González-Ferrer, Castro-Martín, Kraus & Eremenko (2017).** "Childbearing patterns among immigrant women and their daughters in Spain: over-adaptation or structural constraints." *Demographic Research* 37(19):599–634. doi:10.4054/DemRes.2017.37.19
  - Event-history models of first, second and third births. [H citation / M scope]
- **González-Ferrer, Hannemann & Castro-Martín (2016).** "Partnership formation and dissolution among immigrants in the Spanish context." *Demographic Research* 35(1):1–30. doi:10.4054/DemRes.2016.35.1 [H]
- **Kulu, Hannemann, Pailhé, Neels, Krapf, González-Ferrer & Andersson (2017).** "Fertility by birth order among the descendants of immigrants in selected European countries." *PDR* 43(1):31–60. doi:10.1111/padr.12037
  - Six countries; many descendants have first-birth levels close to natives. [M]
  - Spain's inclusion: UNVERIFIED. A companion working paper has a Spain case study.
- **Kulu, Milewski, Hannemann & Mikolai (2019).** "A decade of life-course research on fertility of immigrants and their descendants in Europe." *Demographic Research* 40(46):1345–1374. doi:10.4054/DemRes.2019.40.46
  - Review of the socialisation, adaptation, selection, disruption and interrelated-events hypotheses. [H]
- **Bueno, Lozano & Adserà (2023).** "Advanced or postponed motherhood? Migrants' and natives' gap between ideal and actual age at first birth in Spain." *Demographic Research* 49(22):565–600. doi:10.4054/DemRes.2023.49.22
  - 2018 Fertility Survey: migrants report an earlier ideal age at first birth than natives. [M]
- **Wu, del Rey Poveda & Grande (2026).** "Partnership and fertility trajectories of immigrant women across the migration process to Spain." *Population, Space and Place* 32(7). doi:10.1002/psp.70375 [H citation]

### B8. The 2007–2010 "cheque-bebé" (€2,500 universal birth benefit)

- **González (2013).** "The effect of a universal child benefit on conceptions, abortions, and early maternal labor supply." *AEJ: Economic Policy* 5(3):160–188. doi:10.1257/pol.5.3.160
  - Policy: €2,500 for births from 1 July 2007, unexpectedly announced on 3 July 2007.
  - Design: regression discontinuity by date or month of birth, plus difference-in-differences with calendar-month fixed effects for conceptions and abortions.
  - Data, per the working-paper version (BSE WP 574, https://bw.bse.eu/wp-content/uploads/2015/09/574-file.pdf):
    - INE Vital Statistics birth microdata; month of birth and weeks of gestation give the conception month.
    - Monthly abortion counts supplied by 9 regions (about 80% of abortions).
    - Household Budget Survey 2008 (spending, childcare spending).
    - LFS 2008 (maternal employment, separation).
    - EU-SILC 2008 (childcare hours).
  - Findings:
    - Conceptions jumped and abortions fell; at least about 5% more births per year.
    - No rise in household spending.
    - Mothers stayed out of work longer and used less formal childcare.
    - Short-run fall in parental separation.
  - [H for the abstract and the working paper; the published-version details may differ slightly]
- **González & Trommlerová (2023).** "Cash transfers and fertility: how the introduction and cancellation of a child benefit affected births and abortions." *J Human Resources* 58(3):783–818. doi:10.3368/jhr.59.1.0220-10725R2
  - Data:
    - public INE birth-certificate microdata;
    - restricted Ministry of Health abortion microdata (all 1,738,188 abortions, 2000–2017);
    - a monthly panel of 50 provinces.
  - Design: RD–DiD.
  - Effects on birth rates:
    - **introduction +3%**;
    - **cancellation announcement (May 2010) a transitory +4%**;
    - **cancellation (births from 1 Jan 2011) −6%**.
  - Evidence of both tempo and quantum effects.
  - The introduction effect is concentrated among high-skilled parents; the cancellation effect is larger among low-skilled parents and poorer regions.
  - [H] from the UPF accepted-manuscript PDF.
- **Borra, González & Sevilla (2019).** "The impact of scheduling birth early on infant health." *JEEA* 17(1):30–78. doi:10.1093/jeea/jvx060
  - Birth certificates 2000–2011: more than 2,000 births were moved from early January 2011 to late December 2010.
  - Borderline low birth weight increased and neonatal mortality spiked. [H] from the 2013 working paper.
- **González & Trommlerová (2021).** "Prenatal transfers and infant health: evidence from Spain." UPF Econ WP 1783.
  - RD on birth records: the benefit reduced later low birth weight; subsequent fertility was unaffected. [H]
  - Publication status: UNVERIFIED.

### B9. Desired vs achieved fertility

- **Beaujouan & Berghammer (2019).** "The gap between lifetime fertility intentions and completed fertility in Europe and the United States: a cohort approach." *PRPR* 38(4):507–535. doi:10.1007/s11113-019-09516-3
  - Intentions at ages 20–24 in the 1990s FFS compared with completed fertility around age 40.
  - The gap in childlessness is widest in Southern Europe and the German-speaking countries; it is largest among the highly educated. [M]
  - Spain is probably included through FFS 1995. UNVERIFIED.
- **Adserà (2006).** "An economic analysis of the gap between desired and actual fertility: the case of Spain." *Review of Economics of the Household* 4(1):75–95. doi:10.1007/s11150-005-6698-y
  - Fertility Surveys 1985 and 1999: high unemployment in the mid-20s pushes fertility below the ideal. [M]
- **Lozano et al. (2024).** *Demographic Research* 51(19); see B1. [H]
- **García-Gómez, Loi & Nitsche (2022).** "Want but won't: a research note on the gap between fertility desires and intentions in Spain." MPIDR WP 2022‑033. doi:10.4054/MPIDR-WP-2022-033. 2018 Fertility Survey. Working paper. [H]
  - Fewer than one-third of women reach their desired number of children by age 33, and fewer than half by 40.
  - Ages 38–39 are a turning point at which intentions are abandoned.
- **Legazpe & Davia (2025).** "Gender differences in the gap between desired and observed fertility in Spain." *J Demographic Economics* 91(3):439–457. doi:10.1017/dem.2024.26. 2018 Fertility Survey. [M]
  - Women: education, unstable employment and partnership status raise the gap.
  - Men: low or unstable income.
- **Lazzari & Beaujouan (2026).** "Infertility and unrealized ideal family size." *PDR* 52(1):70–93. doi:10.1111/padr.70043
  - Cited by VID 2026 alongside the Spanish 2018 Fertility Survey. [H citation / M content]
- **Sobotka & Beaujouan (2014).** "Two is best? The persistence of a two-child family ideal in Europe." *PDR* 40(3):391–419. doi:10.1111/j.1728-4457.2014.00691.x [H]
- **Esteve & Treviño (2019).** "Los grandes porqués de la (in)fecundidad en España." *Perspectives Demogràfiques* 15. doi:10.46710/ced.pd.esp.15 [H citation]
- **CIS 3475 (2024):** mean ideal number of children 2.49. [M]

### B10. Decomposition methods

- **Kitagawa (1955).** "Components of a difference between two rates." *JASA* 50(272):1168–1194. doi:10.1080/01621459.1955.10501299 [H]
- **Das Gupta (1993).** *Standardization and Decomposition of Rates: A User's Manual.* US Census Bureau, Current Population Reports P23‑186. https://www.census.gov/library/publications/1993/demo/p23-186.html
  - Multi-factor, interaction-free main effects. [H]
  - Refinement: Chevan & Sutherland (2009), *Demography* 46(3):429–449, doi:10.1353/dem.0.0060.
  - R package `DasGuptR` 2.2.0 (CRAN, 2026‑08‑04). [H]
- **Shorrocks (2013).** "Decomposition procedures for distributional analysis: a unified framework based on the Shapley value." *J Economic Inequality* 11(1):99–126. doi:10.1007/s10888-011-9214-z [H]
- **Andreev, Shkolnikov & Begun (2002).** "Algorithm for decomposition of differences between aggregate demographic measures and its application to life expectancies, healthy life expectancies, parity-progression ratios and total fertility rates." *Demographic Research* 7(14):499–522. doi:10.4054/DemRes.2002.7.14 [H]
- **Horiuchi, Wilmoth & Pletcher (2008).** "A decomposition method based on a model of continuous change." *Demography* 45(4):785–801. doi:10.1353/dem.0.0033 [H]
  - R package `DemoDecomp` 1.14.1 (CRAN). [H]
- **Decomposing TFR or CFR into childlessness vs. parity progression:**
  - Zeman et al. (2018), B3. [H]
  - Esteve et al. (2016), B3: decline mainly from childlessness. [H]
- **Composition vs. rate effects:**
  - Education: Beaujouan, Brzozowska & Zeman (2016) [H citation]; Reher & Requena (2019), regression-based decomposition [H].
  - Migrant share: Sobotka (2008), citing Gabrielli, Paterno & Strozza (2007) [H].
  - Partnership: **Nishikido, Cui & Esteve (2022).** "Partnership dynamics and the fertility gap between Sweden and Spain." *Genus* 78:26. doi:10.1186/s41118-022-00170-w
    - 2018 Fertility Survey vs Swedish GGS 2012/13; Kitagawa decomposition.
    - About **74% of the Sweden–Spain difference in first births before age 30** is due to partnership composition. [M]
- **Tempo/quantum:** Bongaarts & Sobotka (2012), TFRp\* [H].

### B11. COVID-19 and births in Spain

- **Cozzani, Fallesen, Passaretta, Härkönen & Bernardi (2023, online; 2024 issue).** "The consequences of the COVID-19 pandemic for fertility and birth outcomes: evidence from Spanish birth registers." *PDR* 50(S1):153–176. doi:10.1111/padr.12536 [M]
  - Full-population birth registers.
  - Birth outcomes improved in Nov–Dec 2020.
  - The later fertility drop was concentrated among first births, mothers without tertiary education, and the youngest and oldest mothers.
  - Interpreted as selective disruption of conceptions.
- **Sobotka, Zeman, Jasilioniene, Winkler-Dworak, Brzozowska, Alustiza-Galarza et al. (2023 online; 2024 issue).** "Pandemic roller-coaster? Birth trends in higher-income countries during the COVID-19 pandemic." *PDR* 50(S1):23–58. doi:10.1111/padr.12544
  - The STFF-based preprint reported Spain's births down about 20% in Dec 2020–Jan 2021, the sharpest drop of the countries analysed. [M]
- **González & Trommlerová (2024).** "The impact of COVID-19 on fertility in Spain." *AEA Papers & Proceedings* 114:381–386. doi:10.1257/pandp.20241123 [M]
  - A large fall in Dec 2020–Jan 2021 followed by **full catch-up during 2021**; net effect about +5% in the published abstract.
  - The fall was moderate among native women with a strong rebound; the decline among foreign women came earlier and lasted longer.
- **Aassve, Cavalli, Mencarini, Plach & Sanders (2021).** "Early assessment of the relationship between the COVID-19 pandemic and births in high-income countries." *PNAS* 118(36):e2105709118. doi:10.1073/pnas.2105709118 [H citation / L Spain detail]
- **Data:** HFD STFF monthly series for Spain to 09/2025 [H]; Eurostat `demo_fmonth` to 2025 [H].

### B12. Partnership (context)

- **Domínguez-Folgueras & Castro-Martín (2013).** "Cohabitation in Spain: no longer a marginal path to family formation." *Journal of Marriage and Family* 75(2):422–437. doi:10.1111/jomf.12013 [H citation]
- **Baizán (2009).** "Regional child care availability and fertility decisions in Spain." *Demographic Research* 21(27):803–842. doi:10.4054/DemRes.2009.21.27 [H citation]
- **Seiz, Castro-Martín, Cordero-Coma & Martín-García (2022).** "La evolución de las normas sociales relativas a las transiciones familiares en España." *Revista Española de Sociología* 31(2):a106. doi:10.22325/fes/res.2022.106 [H citation]

---

## C. Could not verify, or verify before relying on

1. **HFD adjTFR, PPR and PATFR values for Spain.** These need a logged-in download; I verified file existence and coverage only.
2. **`readHFCweb()`/`readHFC()`** are not in the `HMDHFDplus` 2.0.8 function index; their status is unknown.
3. **CFE sex coverage for Spain**: probably women only.
4. **SF2.2 (OECD ideal vs actual number of children)**: possibly discontinued or "under development".
5. **Whether the `OECD`, `essurvey` and `ipumsr` packages work** with the current OECD API, ESS portal and IPUMS-I API.
6. **ESS registration requirement**, and Spain's presence in R3 and R9 checked row by row (high likelihood, not checked).
7. **CIS microdata download conditions.** Also whether GGP "SFS 2006" is exactly CIS study 2639 (dates match).
8. **ESD-1991 sample size and universe; ENI-2007 universe.**
9. **The 1977 Spain WFS microdata**: no DHS WFS archive page found.
10. **UN WPP 2026**: not found. The UN Data Portal API token requirement comes from secondary sources only.
11. **Literature details marked [L] or [M]**, notably:
    - Spain's inclusion in Kulu et al. (2017), Beaujouan & Berghammer (2019) and Beaujouan et al. (2016);
    - Baizán (2020) data country;
    - exact title of Castro-Martín & Martín-García (2013);
    - Requena & Reher (2025) findings;
    - publication status of González & Trommlerová's prenatal-transfers paper.
12. **No study of the 2022 Spanish labour reform's effect on fertility** was found. Chiocchio et al. (2026, CEPR DP), Martínez-Jiménez & Vall Castelló (2023, SSRN), Lopes (2020, SSRN) and García-Gómez et al. (2022, MPIDR WP) are working papers, not peer-reviewed.

---

## D. Most valuable non-INE sources, with access hurdles

1. **HFD (Spain).**
   - Value: the only ready-made Spanish series for order-specific ASFR (1975–2023); cohort ASFR and CCF; adjTFR (1976–2022); parity-specific exposures and conditional rates or PATFR (1991–2023, census 1991 and 2011); cohort fertility tables (1960–1998).
   - **Hurdle:** free registration; data files need login. `readHFDweb()` needs username and password. Spanish birth-order and childlessness quality warnings apply.
2. **HFD STFF.**
   - Value: monthly Spanish births and TFR to 09/2025 for the COVID-19 analysis.
   - Hurdle: appears open (CC BY 4.0).
3. **CFE database.**
   - Value: census-based CFR, parity distribution, childlessness and PPRs by education and origin for cohorts 1911–1971 (1991 and 2011 censuses).
   - Hurdle: free, no registration; manual CSV export; no R package.
4. **Eurostat.**
   - Value: `demo_find`, `demo_frate`, `demo_fordagec`; birth counts by mother's country of birth, citizenship, education and activity (2007–2024) plus matching denominators; regional data.
   - Hurdle: open, through the `eurostat` R package. **No fertility rates by origin**, so they must be built from counts. Gaps in Spanish birth-order data for 1976–79 and 1981–82.
5. **GGP Harmonized Histories.**
   - Value: harmonised fertility and union histories from Spain's 2006 (CIS) and 2018 (INE) fertility surveys, comparable with GGS countries.
   - **Hurdle:** registration on the GGP Data Portal. Spain is **not** in GGS-I or GGS-II.
6. **VID European Demographic Data Sheet 2026.**
   - Value: recent comparative benchmarks (TFRp\* 2022 = 1.27; CCF 1984 = 1.37; childlessness 1984 = 25%).
   - Hurdle: none (PDF only).
7. **OECD Family Database.**
   - Value: comparative policy (PF1.1, PF2.1, PF3.x) and outcomes (SF2.3, SF2.5).
   - Hurdle: Excel downloads.
8. **CIS 2639 (2006) and 3475 (2024).**
   - Value: desired fertility, values, ideal number of children.
   - Hurdle: CIS download conditions unverified.
9. **IPUMS-I.**
   - Value: census samples (children ever born only for 1981 and 1991).
   - **Hurdle:** application and approval; individual licences; no redistribution.
10. **EU-LFS / EU-SILC scientific-use microdata.**
    - **Hurdle:** institutional research-entity recognition (about 4 weeks) plus proposal (about 8–10 weeks). PUFs are limited.
11. **ESS R3 and R9 Timing of Life.**
    - Value: norms on ideal ages and upper age limits for childbearing.
    - Hurdle: free portal; registration unverified.
12. **UN WPP 2024 / WIC2023 (`wcde`).**
    - Value: projections and comparisons.
    - Hurdle: the UN API needs a token; `wpp2024` comes from GitHub.
