# INE data for analysing fertility in Spain: inventory of sources, access and limits

Research date: 2026-12-08. This is fact-finding only and makes no design recommendations.

**Confidence tags**
- **[H] High.** I read it directly in the cited official INE file, page or API response during this research, or in a microdata file I downloaded and tabulated.
- **[M] Medium.** It comes from a secondary source or a search snippet, or it is my inference from data I did check.
- **[U] Unverified.** I could not confirm it. Treat it as an open question.

**Common URL roots**
- INEbase operation pages: `https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=...`
- JSON API: `https://servicios.ine.es/wstempus/js/ES/...`
- Microdata: `https://www.ine.es/ftp/microdatos/...`

---

## 0. Cross-cutting facts

### 0.1 INE release calendar
Source: https://www.ine.es/dynt3/Calendario/calenHTML.htm (page updated 27 Nov 2026) [H]

| Date | Release |
|---|---|
| 29 Sep 2026 | Encuesta de Fecundidad 2025, provisional ("avance") data, already out |
| 18 Nov 2026 | IDB 2025, MNP 2025 (births) and mortality tables, already out |
| 24 Nov 2026 | Censos Anuales, demographic variables at 1 Jan 2024–2026, plus Indicadores de Crecimiento y Estructura, already out |
| 4 Dec 2026 | Padrón official municipal figures at 1 Jan 2026, already out |
| **17 Dec 2026** | **"Encuesta de Fecundidad. Datos definitivos. Año 2025"**, confirmed in the calendar |
| 29 Apr 2026 | Censos Anuales education and labour variables at 1 Jan 2024 and 2025, already out |

### 0.2 INE JSON API (Tempus)
Sources: https://servicios.ine.es/wstempus/js/ES/OPERACIONES_DISPONIBLES and the tests below [H].

**Endpoints I used:**
- `TABLAS_OPERACION/{op}`
- `DATOS_TABLA/{id}?nult=n&tip=A&tv=var:value`
- `GRUPOS_TABLA/{id}`
- `VALORES_GRUPOSTABLA/{id}/{grp}`
- `SERIES_TABLA/{id}`

**Operation codes:**

| Code | Id | Operation |
|---|---|---|
| IDB | 30264 | Indicadores Demográficos Básicos |
| MNPN | 30304 | MNP Nacimientos |
| EF | 30317 | Encuesta de Fecundidad |
| ECP | 30282 | Estadística Continua de Población |
| CENSOP | 30281 | Censo de Población |
| EPA | 30308 | Encuesta de Población Activa |
| ECV | 30453 | Encuesta de Condiciones de Vida |
| DPOP | 30245 | Padrón municipal figures |

**Volume limit:** large tables return `{"status":"No puede mostrarse por restricciones de volumen"}`. Table 32010 does this unfiltered. [H]
- **Workaround 1, filter with `tv=`.** For example, `DATOS_TABLA/32010?tv=349:16473&tv=710:21331&tv=311:15668&tv=715:15668` worked. [H]
- **Workaround 2, bulk CSV.** Use `https://www.ine.es/jaxiT3/files/t/es/csv_bdsc/{id}.csv`. For table 32010 this gave 574 MB and about 3.16 M lines. [H]
- **Older PC-Axis "tpx" tables** are not in Tempus. They can be fetched as `https://www.ine.es/jaxi/files/tpx/es/csv_bdsc/{tpx}.csv`. [H for the pattern; I tested it on several tables]

**Microdata formats:** for data years 2016+, the MNP microdata zips contain:
- R (`.RData`), CSV (`.tab`), SAS, SPSS and STATA versions
- the fixed-width `.txt`
- for MNP 2025, also a `.parquet` file and a JSON design file

[H for MNP; M as a generalisation to other operations]

---

## 1. MNP Estadística de Nacimientos (births, deliveries, late foetal deaths)

### 1.1 Access, files and years

**Results and microdata page:** https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177007&menu=resultados&idp=1254735573002 [H]

**Access route:** free download, no registration. [H]

**Three microdata products** [H]:

| Product | Unit of record | Years | Data files | Layouts |
|---|---|---|---|---|
| Nacimientos | one live birth | 1975–2025, all years | `https://www.ine.es/ftp/microdatos/mnp_nacim/` ("datos nacimientos 00.zip" style for early years; `datos_nacimientos11.zip`…`datos_nacimientos25.zip`) | `dr_MNPnacim_Desde2016.xlsx`, `disreg_nacimientos.zip` (2007–2015), "disreg nac 96.zip", "disreg nac 80-95.zip", "disreg nac 75-79.zip" in the same folder |
| Partos | one delivery, with up to 6 newborns, live or dead | 1975–1978 and 1980–2025; **1979 not available** | `https://www.ine.es/ftp/microdatos/mnp_partos/` (`datos_partos07.zip`…`datos_partos25.zip`) | `dr_MNPpartos_Desde2016.xlsx` (layout updated 18 Nov 2026), `disreg_Partos.zip`, "disreg partos 96/80-95/75-79.zip" |
| Muertes fetales tardías | one late foetal death | 1975–2025, **1976 not available** | `https://www.ine.es/ftp/microdatos/mnp_muefet/` | |

**Corrections:** the 2023 nacimientos file was corrected on 30 Mar 2026 (occupation variable). [H]

**Formats:**
- Before 2016: fixed-width text plus a layout file (DOC or XLS).
- 2016+: zips with R/CSV/SAS/SPSS/STATA. [H]
- The 2025 zip (75 MB, server timestamp 17 Nov 2026) contains `CSV/MNPnacim_2025.tab`, `R/MNPnacim_2025.RData`, `md_MNPnacim_2025.parquet`, `dr_MNPnacim_2016.json` and the fixed-width `md_` txt. [H, inspected]

**Statistical bulletins (questionnaires):** four periods, all linked from the results page [H]:
- 1975–80 (`cues_nac_75-80.pdf`)
- 1981–94 (`cues_nac_81-94.pdf`)
- 1995–2006 (`t20e301_mnp_part_c.pdf`)
- from 2007 (`cues_nac_07.pdf`)

### 1.2 Record layouts, period by period (nacimientos file)
All of this comes from the layout files listed above, which I downloaded and read. [H]

**1975–1979 (LRECL 50)**
- **Event:** registration province and municipality, birth month and year, sex.
- **Legitimacy:** `LEGI` (1 legítimo / 6 ilegítimo). This is the only marital-status proxy.
- **Birth:** place, assistance, multiplicity (1–4+), maturity (term or premature), normality.
- **Mother:**
  - birth month and year; `ANCUM` (age)
  - `PROFM` (profession, 12 groups including students, home duties, retired and unclassifiable)
  - `N1` (married in first nuptials), date of last marriage
  - `NUMHIJOS` (live births including this one), date of last live-born child
  - province and municipality of residence
- **Father:** birth date, `PROFP`, `ANCUP` (age).
- **Interval:** `INTERG` (intergenesic interval in **years**), **for married mothers only** (99 otherwise).
- **Not present:** nationality, country of birth, education, gestation weeks, birth weight.

**1980–1995 (LRECL 68)**
- **Adds:**
  - weeks of gestation
  - `CASADA` (married yes/no), `CASAPV` (first marriage), date of current marriage
  - `NUMHIV` (number of previous live births), `FECPARTA` (date of the previous delivery)
  - child: vital status, sex, hours lived, **birth weight in grams**, cause of death
  - size of registration municipality; `TMUNRESM` (size of the mother's residence municipality)
  - `EDAM` (mother's age), `AÑOSCAS` (years married), `EDADMCM` (age at marriage), `EDADP` (father's age)
- **Interval:** `INTERG` still in years and still married mothers only.
- **Not present:** nationality, education.

**1996–2006 (LRECL 85)**
- **Adds:**
  - four-digit years
  - `NUMHV` (previous live births), `MESHAN`/`ANOHAN` (month and year of the previous child's birth)
  - `CAS`/`CASP` (married; first marriage), `FMAT` (date of marriage), `PROFM`/`PROFP` (same 12 profession groups)
  - `TMUNIN`/`TMUNR` (size of registration and residence municipality)
  - `EDADM`, `EDADMM` (mother's age at marriage), `ANOCA` (years married), `EDADP`
  - **`NACMAD`/`NACPAD`: mother's and father's nationality code**
- **Interval:** `ININHA` (intergenesic interval in **months**), blank or 999 if the mother is not married.
- **Not present:** country of birth, education.

**2007–2015 (LRECL 202; new OCR bulletin introduced in 2007)**
- **Place of delivery:** `PROPAR`/`MUNPAR`.
- **Mother's nationality:** `NACIOEM`/`NACIOXM`/`PAISNACM`; `CUANNACM` (when nationality was acquired: at birth or later).
- **Mother's place of birth:** `PROMA`/`MUNMA`/**`PAISNXM`** (country of birth when born abroad). **Country of birth starts in 2007.**
- **Mother's residence, including abroad:** `PROREM`/`MUNREM`/`PAISRXM`.
- **Education, `ESTUDIOM`/`ESTUDIOP`:** a 10-level national scheme collected on the bulletin:
  - 01 cannot read or write
  - 02 less than 5 years of school
  - 03 school without completing EGB/ESO
  - 04 EGB/ESO
  - 05 Bachiller/BUP/COU
  - 06 FP I / grado medio
  - 07 FP II / grado superior
  - 08 Diplomatura
  - 09 Licenciatura
  - 10 Doctorado
  - 00 or blank: no consta
- **Occupation, `CAUTOM`/`CAUTOP` ("profesión"):** 13 codes that mix CNO-94-like major groups with inactive categories (11 student, 12 home duties, 13 pensioner); 00 no consta.
- **Marital status and partnership:**
  - `ECIVM` (legal marital status: married, single, separated/divorced, widowed)
  - `CASPNM` (first marriage), `MESMAT`/`AÑOMAT` (date of marriage)
  - **`PHECHO` (has a pareja de hecho)**, **`ESTABLE1` (first stable union)**, `MESEST1`/`AÑOEST1` (start of the current union)
- **Children:**
  - `NUMH` (children including this delivery, live and dead), `NUMHV` (live births in earlier deliveries)
  - previous child: date, place of birth, nationality
- **Father:**
  - birth date, nationality, country of birth (`PAISNXP`), residence
  - `DONDEP` (where the father lives, relative to the mother)
- **Derived variables:**
  - `EDADM`, `EDADMM`, `EDADMREL` (age at start of union)
  - `ANOCA`, `ANOREL` (years of union)
  - `INIHA` (interval in months, defined from marriage or from the previous child)
  - `EDADP`, child's nationality, `SEXO`, `PESON` (weight), `CLASIF`
  - **`SORDENV` (live-birth order)**, `NUMHVT` (total live births over the mother's life), `TMUNPAR`
- **Anonymisation:**
  - municipality codes are suppressed for municipalities under 10,000 inhabitants
  - `TPAIS*` flags mark whether a country code is shown (1 desagregado / 2 resto de países / 3 no consta), so rare countries are grouped

**2016 onward (`dr_MNPnacim_Desde2016.xlsx`, LRECL 202)**
- Same structure as 2007–2015, with these changes:
  - **`ESTUDIOM`/`ESTUDIOP` recoded to CNED-2014**, 12 levels (01 analfabetos … 12 doctorado; 99 no consta)
  - **`CAUTOM`/`CAUTOP` become "código ocupación", CNO-11 major groups** 00–09; 99 no consta
  - **new `RELAM`/`RELAP` (relation to activity):** 1 ocupado, 2 parado, 4 invalidez, 5 pensionista, 6 otra, 7 estudiante, 9 NC
- These three variables are assigned from administrative and census sources, not from the bulletin (see 1.4).

**Partos file, 2007+ and 2016+** [H]
- One record per delivery (LRECL 314 in 2016+).
- **Mother, father and previous-child blocks:** the same as the births file.
- **Delivery block:**
  - `LUGARPA` (place of delivery), `ASISTIDO` (assisted)
  - `MULTIPLI` (number born, live and dead)
  - `NORMA` (normal or complicated), **`CESAREA` (caesarean, present from 2007)**
  - `INTERSEM` (term or premature), `SEMANAS` (weeks of gestation)
- **Per-newborn block, repeated for up to 6 newborns:** nationality, sex, weight, survival beyond 24 h, born alive or dead, autopsy, cause of death, `CLASIF`, `SORDENV1-6`.
- **Activity (2016+ layout):** `RELAM`/`RELAP`.
- **Caesarean in older layouts:** I did not find `CESAREA` in the 1980–95 or 1996–2006 partos layouts (text search) [M].

### 1.3 When key variables start and change (nacimientos)

| Concept | 1975–79 | 1980–95 | 1996–2006 | 2007–2015 | 2016+ |
|---|---|---|---|---|---|
| Mother's age | yes (`ANCUM` / birth date) | yes | yes | yes | yes |
| Birth order | `NUMHIJOS` | `NUMHIV` | `NUMHV` | `NUMH`, `NUMHV`, `SORDENV`, `NUMHVT` | same |
| Marital status | legitimacy only | married yes/no | married yes/no | legal status, 4 categories | same |
| Cohabitation (pareja de hecho, stable union) | no | no | no | yes (`PHECHO`, `ESTABLE1`, union dates) | yes, but since Oct 2015 collected only on the paper bulletin (see 1.4) |
| Interval since previous birth | years, married only | years, married only | months, married only | months, all mothers | same; previous-child date filled by record linkage for 2016+ |
| Mother's nationality | no | no | yes (`NACMAD`) | yes, with country | yes; from 2025 taken from the Padrón |
| Mother's country of birth | no | no | no | **yes (`PAISNXM`)** | yes; from 2025 taken from the Padrón |
| Mother's education | no | no | no | bulletin, 10 levels, high non-response | CNED-2014, administratively assigned |
| Mother's occupation | 12 profession groups | 12 groups | 12 groups | 13 codes (CNO-94-like plus inactive) | CNO-11 major group, administratively assigned |
| Mother's activity status | inside the profession list | same | same | inside `CAUTOM` | `RELAM` |
| Gestation weeks / birth weight | maturity flag only | weeks and weight added | yes | yes | yes |
| Father's age and occupation | yes | yes | yes, plus nationality | plus country of birth, education, co-residence (`DONDEP`) | plus `RELAP` |

### 1.4 Data collection changes (methodology)
Source: https://www.ine.es/metodologia/t20/t2030301.pdf (methodology note dated Nov 2026) [H unless marked]

**Information flows**
- Births registered in person: the Boletín Estadístico de Parto (BEP), the paper bulletin.
- **Since October 2015:** telematic registration from hospitals (the "ANDES" system), about 55% of registrations nationally.
  - ANDES **does not collect previous-child data or the mother's cohabitation situation**.
- Ministry of Justice registration files are used as a fallback. They lack delivery details and weight.
- **From 2011:** births dying within 24 h use the medical death certificate.

**Timeline of changes**
- **2007:** the bulletin changed format (OCR) and content. This is why the layout breaks in 2007.
- **From 2015:** these are collected only via the BEP: years married, cohabitation variables (first marriage, pareja de hecho, start of union, years of union) and previous-child data.
- **From the 2023 data:** the previous child's date and place are recovered from historical birth files (record linkage).
- **Methodology §8.3:** the 2016–2022 microdata were **republished on 24 Jul 2024**, enriched the same way through linkage to birth files from 1996–2022. Copies downloaded before that date differ.
- **Methodology §8.2, education, activity and occupation for 2016+:**
  - These are assigned from pre-census and census administrative files, not from the bulletin.
  - Activity and occupation: people aged 16+ at 1 Jan. Education: people aged 25+, then **all ages from the 2022 data**.
  - A small "no consta" remains because non-residents cannot be linked.
  - The note says the bulletin versions "tradicionalmente… con una falta de respuesta muy alta" (traditionally had very high non-response).
  - The assigned values are provisional and may be revised.
- **Methodology §8.4, from the 2025 results:** these variables come from the **Padrón at 1 Jan** where available:
  - mother's (and father's) date and place of birth
  - residence
  - sex
  - nationality

  This is a potential break between 2024 and 2025 in nationality, country of birth and residence.

**Publication**
- Detailed tables are available from 1996.
- Definitive results for year t are published in Q4 of t+1.
- There is also a monthly "Estimación Mensual de Nacimientos".

### 1.5 Missingness, from my own tabulations of the microdata
Source: the `datos_nacimientos23/24/25.zip` files I downloaded [H for the counts]. Shares are of all records.

| Variable | 2023 (N=320,656) | 2024 (N=318,005) | 2025 (N=321,684) |
|---|---|---|---|
| `ESTUDIOM` (education) | filled; code 99 = 4.5% (father `ESTUDIOP` 99 = 8.8%) | **100% blank** | **100% blank** |
| `CAUTOM` (occupation) | filled; 99 = 37.3% (includes non-employed) | **100% blank** | **100% blank** |
| `RELAM` (activity) | 64.9% employed, 10.8% unemployed, 4.6% NC | **100% blank** | **100% blank** |
| `PHECHO` (pareja de hecho) | 79.5% blank | 79.6% blank | 83.0% blank (7.5% yes, 9.5% no) |
| `ESTABLE1` | n/a | n/a | 93.2% blank |
| `ANIOHAN` (previous child's year) | 53.9% blank | 54.4% blank | 60.7% blank (`NUMHV`=0 for 52.4%) |
| `DONDEP` (father's residence) | 38.8% blank | 47.8% blank | 53.3% blank |
| `CASPNM` (first marriage) / `ANIOMAT` (marriage year) | n/a | n/a | 78.6% / 51.4% blank |
| `ECIVM`, `SORDENV`, `NUMHV` | complete | complete | complete (50.1% married) |
| `PAISNXM` (mother's country of birth) | n/a | n/a | 0.2% blank |
| `EDADP` (father's age) | n/a | n/a | 3.7% blank |
| `SEMANAS` / `PESON` (weeks / weight) | n/a | n/a | 6.1% / 3.7% blank |
| `MUNREM` (residence municipality) | n/a | n/a | 17.5% blank (suppressed under 10k) |

n/a means not tabulated.

**Inference [M]:** education, occupation and activity are added to the MNP microdata with a lag of roughly two years, because they depend on the census and administrative files.
- **Evidence:** the published education, occupation and activity tables (32010, 32463, 32466) cover 2016–2023 and were last modified 17 Dec 2025 (API metadata, [H]).
- **Unverified [U]:** whether, and when, the 2024 and 2025 microdata will be re-issued with these variables.

**"No consta" share for mother's education (table 32010, API, national total)** [H]

| Year | 2016 | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 |
|---|---|---|---|---|---|---|---|---|
| Share | 16.6% (68,177 / 410,583) | 15.1% | 13.3% | 14.4% | 14.4% | 11.7% | 3.8% | 4.5% |

The jump in 2022 matches the methodology's "all ages from 2022" change.

Other visible discontinuities in table 32010 [H]:
- "Másteres": 9,403 (2017) → 20,296 (2018)
- "Educación primaria": 28,758 (2017) → 18,908 (2018)

### 1.6 MNP 2025 headline figures
Source: https://www.ine.es/dyngs/Prensa/MNP2025.htm, 18 Nov 2026 [H]

- **Births:** 321,684, +1.2%, the first rise in years; −23.5% versus 2015.
- **Mother's nationality and birthplace:**
  - 26.1% of births were to foreign-national mothers
  - 34.4% (110,572) were to foreign-born mothers
- **Total fertility rate (ICF):** 1.11 (Spanish 1.08, foreign 1.26).
- **Mean age at maternity:** 32.7 (Spanish 33.3, foreign 30.6).
- **Older mothers:** 10.3% of births were to mothers aged 40+.
- The release presents the 2025 data as definitive.

---

## 2. Indicadores Demográficos Básicos (IDB)

**Pages and access**
- Results page: https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177003&menu=resultados&idp=1254735573002 [H]
- Table list: https://servicios.ine.es/wstempus/js/ES/TABLAS_OPERACION/IDB [H]
- Free. API (JSON), Excel/CSV/PC-Axis from the web tables.

**Methodology:** https://www.ine.es/metodologia/t20/metodologia_idb.pdf [H]

**Denominators**
- **Up to 2020:** Estimaciones Intercensales.
- **From 2021:** Censos anuales.
- **Municipal indicators for 2014–2020:** the Estadística del Padrón Continuo.
- **Mean population, 1975–2020:** the stock at 1 July.
- **Mean population, 2021+:** the average of the 1 Jan stocks of t and t+1. This is a definitional change in the denominator.

**Breakdowns and coverage**
- **Classification variables:** sex, age, nationality (**Spanish / foreign only**), place of residence, and birth order for births. **No country of birth, education or marital-status breakdown of fertility rates.**
- **Start years:** most series start in **1975**; municipal indicators from **2014**.
- **Universe:** births to mothers resident in Spain.
- **Age range:** rates cover ages 15–49, with births at ≤14 and ≥50 folded into the end ages (per methodology; [H]).

**Fertility tables** (table ID: content, start year if checked) [H, from TABLAS_OPERACION/IDB]

| Indicator | Table IDs |
|---|---|
| Total fertility rate (Tasa Global de Fecundidad) | 1409 (national, by nationality, 1975+); 1443 (CCAA × nationality); 1480 (province); 30665 (municipality, 2014+) |
| Age-specific rates (ASFR), 5-year groups | 29293 / 29294 (national × nationality, 1975+); 66268 (CCAA × nationality); 29295 / 66269 (province); 30666 (municipality) |
| ASFR by single age × birth order × nationality | 1406 (national, 1975+); 1440 / 67224 (CCAA); 1466 / 67225 (province) |
| ICF (Indicador Coyuntural de Fecundidad) by birth order × nationality | 1407 (national, 1975+); 1441 / 67226 (CCAA); 1478 / 67227 (province); 30667 (municipality, 2014+) |
| Mean age at maternity by order × nationality | 1579 and 48879 (national, 1975+); 1580 (CCAA); 1581 / 77116 (province); 30668 (municipality); 30673 (mean age at first child, municipality) |
| % births by order | 1495, 1496, 1497, 2776, 2777, 30675 |
| % births to non-married mothers | 1410, 1444, 1481, 30676 |
| Crude birth rate | 1381, 1432, 1470, 30664, 67222, 67223, 77115 |
| Birth rate by nationality | 1382, 1433, 49429 (2002+) |
| Sex ratio at birth | 1499, 1501, 1522 |

**Table 1407 checked with an API call** [H]:
- totals and orders 1, 2, 3, 4+ exist for **1975–2025**
- the **Spanish / foreign split exists only for 2002–2025**

**Not found in the IDB** [M-H, after searching the full table list]:
- any indicator by mother's country of birth
- any male or paternal fertility indicator
- any cohort completed-fertility table

---

## 3. Encuesta de Fecundidad (EF)

**Pages and access**
- Results and microdata page: https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177006&menu=resultados&idp=1254735573002 [H]
- Microdata folder: `https://www.ine.es/ftp/microdatos/fecun/`. Free download.

**API coverage:** the Tempus API (op EF) contains only 3 tables (45527–45529, 2018: an SDG indicator on demand for family planning among women 18–49). The main EF results are PC-Axis (tpx) tables, for example:
- tpx 80339: women 18–55 by number of children and age, 2025 provisional
- tpx 80375: the same for men

[H]

### 3.1 Editions

| Edition | Fieldwork | Universe | Sample | Microdata on INE | Source |
|---|---|---|---|---|---|
| 1977 | 1977 | **ever-married** women 15–49 | 6,450 women | **None on INE** [H]. GHDx lists the Spain World Fertility Survey 1977 with 6,450 sampled and 6,222 completed interviews [M]. Whether the microdata can be obtained from the WFS archive: **[U]** | INE note https://www.ine.es/daco/daco42/analisoci/fecundi/notafec99.pdf ; https://ghdx.healthdata.org/record/spain-world-fertility-survey-1977 |
| 1985 | 1985 | women 18–49, any marital status | 9,000 (planned vs achieved not confirmed) [M] | yes: `diseno_fecun_85.zip`, `datos_fecun_85.zip` [H] | notafec99.pdf |
| 1999 | Nov 1998 – Feb 1999 | women 15–49 in family dwellings, plus a short questionnaire for women 50+ | 7,749 women 15–49 interviewed | yes: `diseno_fecun_99.zip`, `datos_fecun_99.zip` [H] | notafec99.pdf; layout `Anonimiz1.xls` |
| 2018 | 12 Mar – 25 Jun 2018 | **women and men** 18–55 in family dwellings | effective 17,175 (14,556 women, 2,619 men) in 1,886 census sections; theoretical 25,000 women and 5,000 men; Navarra enlarged by Nastat | yes, 6 zips (see below) [H] | https://www.ine.es/metodologia/t20/fecundidad2018_meto.pdf ; https://www.ine.es/prensa/ef_2018_d.pdf |
| 2025 | 29 Sep 2025 – 31 Mar 2026 (26 weeks) | people 18–55 in principal dwellings; independent samples for men and women, and per CCAA | 14,736 (12,501 women, 2,235 men) in 1,855 census sections; two-stage stratified design; CAWI/CATI/CAPI | **not yet; no release date found [U]** | https://www.ine.es/dyngs/Prensa/pEF2025.htm |

### 3.2 Content by edition

**1985** (`FECUND.A85DISE.TXT`, LRECL 926) [H]

| Topic | Content |
|---|---|
| Background | education, religion, type of area |
| Marital history | up to 5 marriages, stable unions with dates |
| Contraception | yes |
| Birth history | live and dead children |
| Pregnancy history | including wanted / unwanted |
| Intentions | desired number at union formation; intention to have more and timing; total intended; ideal number if starting over |
| Occupational history | worked before and after first union and first child; job category |
| Current situation | physical possibility; reasons for and against more children; sterilisation |
| Husband or partner | birth date, education, situation, socio-economic category |
| Weight | `FACTOR` |

**1999**: files VIVIEN (dwelling), MIEMBROS (household members), MAYORES (women 50+) and FECUND (women 15–49) [H]

| Topic | Content |
|---|---|
| Demographics | birth date; marital status; date of marriage; partner in household and start of relationship |
| Migration | country of birth; nationality; year of arrival in Spain |
| Education and religion | education completed and in progress; religion |
| Current job | occupation, activity, professional situation, **contract type (`TICONTRA`)**, hours, start date |
| Work history | date of first job; job changes; reasons for leaving work |
| Partner | education, job, contract type |
| Non-co-resident partners | reasons for living apart and intentions to cohabit or marry |
| Union history | **up to 7 unions** with start and end dates and reasons for ending |
| Pregnancies and children | failed pregnancies; full-term births with dates; biological children (date, sex, survival); adoption |
| Fertility treatment | yes (e.g. `TTOEMBAR`) |
| Intentions | contraception; desired number of children; 19 reasons for the gap between desired and actual (economic, housing, work, childcare and others); future intentions and expected number |
| Housing | tenure (`TENENCIA`) and rooms |
| Income | **no income variable found** [M] |
| Weight | `FELEVACI` |
| Derived variables | municipality size (`TAMUN`), interval from first birth (protogenesic) and between births (intergenesic), union durations |

**2018**
- **Files** [H]:
  - layouts: `dr_EFindividual_2018.xlsx`, `dr_EFhogar_2018.xlsx`, `dr_EFhijos_2018.xlsx`
  - data: `Mujeres_Individual.zip`, `Hombres_Individual.zip`, `Mujeres_Tabla_Hogar.zip`, `Hombres_Tabla_Hogar.zip`, `Mujeres_Tabla_Hijos.zip`, `Hombres_Tabla_Hijos.zip`
  - formats: R, SAS, SPSS, STATA, TXT, CSV
- **Correction notice:** 28 Oct 2022 on `OCU15P1`, `OCU15P2` and `OCUPAR`.
- **Weight:** `FACTOR`, calibrated by sex, five-year age group and province.
- **Geography:** women's results are representative by CCAA; men's are national only, and **CCAA is blanked for men in the microdata**.

| Topic | Content |
|---|---|
| Migration and area | country of birth and year of arrival; nationality and nationality at birth; `DEGURBA` (degree of urbanisation) |
| Economic situation | **household income (`INGREHOG`, in intervals)**; difficulty making ends meet |
| Housing | size, rooms, tenure (`REGVI`), % of income spent on housing, year moved in |
| Origins | parents' characteristics, family of origin, dates of leaving home |
| Current partner | living-apart-together (`PARNOCONVI`); cohabitation and marriage dates; union type; intentions to cohabit or marry within 3 years |
| Partner's characteristics | education, occupation, sector, working time, **contract type (`TIPOCONTRATOPAR`)**, income |
| Ex-partners | up to 4, with dates |
| Children table | birth month and year, relationship, co-residence, leave taken, partner's employment before the birth |
| Childcare and policy | childcare arrangements; preferred incentives |
| Pregnancy and reproduction | current pregnancy; pregnancy history (miscarriages, planned or not); attempts to conceive; **assisted reproduction (type, cost, children born through it)**; impediments; sterilisation; contraception; egg freezing |
| Intentions and desires | `NHIJOSDESEO` (desired number); reasons for having no children; perceived effects of a child; gap between desired and actual, with reasons; **intentions within 3 years** and later, with conditions; partner's intention; ideal age and why it was missed |
| Education and work | education (CNED-14) with interruptions; current job (CNO-11 two digits, CNAE sector, working time, **`TIPOCONTRATO`**, own income `INGRESOS`); first job and up to 5 jobs with dates and reasons for leaving; unemployment spells; age at first stable job |
| Values | values and religion |
| Derived variables | `NHIJOS`, `NHIJOBIO`, child counts by age, `SITLABNH` (labour situation at first child) and others |

**2025 status** [H unless marked]
- **Provisional ("avance") results, 29 Sep 2026**, covered only desired fertility, barriers and incentives, and assisted reproduction:
  - 15.5% of women wanted no children (12.3% in 2018); 69.0% wanted 2 or more
  - 34.8% of mothers had fewer children than they wanted
  - 6.0% of women under 56 had ever used assisted reproduction (+11.9% versus 2018); 4.7% for men
- **Definitive results:**
  - the press release says "se publicarán en diciembre de 2026"
  - the INE calendar fixes **17 Dec 2026**
  - they will add family structure and dynamics, partner relationships, current pregnancy, birth control, delayed or advanced maternity, and family of origin
- **Microdata:** no release date or confirmation found for the 2025 microdata **[U]**. The 2018 microdata were published.
- **Comparability across editions:** universes differ, as shown in the table in 3.1. The 2025 release compares its figures with 2018. I did not verify the 2018 collection mode here **[U]**.

---

## 4. Population denominators and census fertility data

### 4.1 Estadística Continua de Población (ECP)
Source: https://www.ine.es/inebaseDYN/ecp30282/docs/meto_ECP.pdf ; API `TABLAS_OPERACION/ECP` [H]

- **Status:** current official population series; replaces the "Cifras de Población". Free; API and CSV.
- **Population by sex × single year of age (0–105+):**
  - table **56934** (national), **56940** (CCAA), **56945** (provinces)
  - series from **1 Jan 1971**
  - reference dates: 1 Jan / 1 Jul in the long series, quarterly in recent years (2023–2026 observed)
  - latest value: 1 Jan 2026 = 49,618,622
- **Tables from 2002:**
  - 56936: age group × nationality
  - 56937: country of birth
  - **56938: sex × single age (0–90+) × nationality (groups) × country of birth (groups)**
  - 56939: by generation
  - 79273–79278: nationality × country of birth
  - 56951 / 56952: Spanish / foreign
- **Family-dwelling tables:** from 2021.
- **[U]:** I did not check whether the pre-2021 part of 56934 exactly equals the Estimaciones Intercensales series the IDB used as denominators up to 2020.

### 4.2 Estadística del Padrón Continuo
Source: https://ine.es/prensa/pad_2022_p.pdf [H/M]

- Operation 30260; last data at 1 Jan 2022, published 24 Jan 2023.
- Then discontinued and replaced by the annual censuses and the ECP.
- Padrón official municipal figures continue as operation DPOP.

### 4.3 Census questions on children ever born

| Census | Children-ever-born question | Microdata variable | Source |
|---|---|---|---|
| 1981 | yes | IPUMS `CHBORN`, ever-married women 14+ | https://international.ipums.org/international-action/variables/CHBORN [H] |
| 1991 | yes | INE microdata `HIJOS` (women; top code "8 or more") [H]; IPUMS `CHBORN` for women 12+, top-coded 7+ [H] | layout `dr_c91.zip`; IPUMS page above |
| 2001 | **apparently dropped**: the INE annex "Otras preguntas censales analizadas pero finalmente descartadas" lists it | none found | https://www.ine.es/censo2001/a1.pdf (search snippet only; the PDF now returns 404) [M] |
| 2011 | yes: "Si la Persona 1 es mujer, ¿ha tenido hijos/as? Considere todos los que nacieron con vida … ¿Cuántos?" | INE 2011 microdata `HIJOS` and `NHIJOS` (women 16+) [H] | questionnaire, Eustat copy: https://en.eustat.eus/document/datos/cuestionarios/cues_cpv_2011_c.pdf [H]; layout `https://www.ine.es/ftp/microdatos/censopv/cen11/Personas detallado_WEB.xls` [H]. The INE originals (censos2011_cuestionario.pdf, censos2011_proyecto.pdf) now return 404 |
| 2021 | **no**: register-based census | layout `dr_CensoPersonas_2021` has **no children-ever-born variable**. It has `NHIJOS_NUC` (co-resident children in the family nucleus), line numbers of parents and spouse, and parents' characteristics [H]. None of the 988 CENSOP API tables is a fertility table [H] | `https://www.ine.es/ftp/microdatos/censopv/cen21/dr_CensoPersonas_2021.zip` |

### 4.4 Census microdata on INE
Source: https://www.ine.es/uc/Kpj8DYAg [H]

**2021**
- 10% sample of households.
- CSV, R, SPSS and STATA.
- Updated 17 Jun 2026 to add `DEGURBA`.
- Municipalities under 10k recoded.
- Files: `.../censopv/cen21/CensoPersonas_2021.zip` and `CensoViviendas_2021.zip`.

**2011**
- National and CCAA files, ASCII.
- Municipalities under 20k recoded.
- File: `.../censopv/cen11/Microdatos_personas_nacional.zip`.
- The sampling fraction of the 2011 microdata file was not recorded here **[U]**.

**2001**
- National file in 6 parts, plus provincial files.

**1991**
- 2% and 10% samples.

### 4.5 IPUMS International (Spain)
Sources: https://international.ipums.org/international-action/samples and the CHBORN page above [H]

- **Samples:** 1981, 1991, 2001 and 2011.
- **1981 / 1991 / 2001:** 5% samples of about 2.08 M / 1.93 M / 2.04 M persons.
- **Harmonised `CHBORN`:** only for 1981 and 1991. The INE 2011 file has children ever born, but I did not see it harmonised in IPUMS.
- **Access:** free with registration and acceptance of a usage agreement [M, standard IPUMS terms; not re-checked].

---

## 5. Encuesta de Población Activa (EPA): linking mothers and children

**Pages and access**
- Microdata page: https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176918&menu=resultados&idp=1254735976595 [H]
- Free quarterly files, **1999 Q1 to 2026 Q3**.
- More detailed files are available on request for a fee [H, stated on the page].

**Layouts** (in `https://www.ine.es/ftp/microdatos/epa/`) [H]:
- `disereg_epa9904.zip` (1999–2004)
- `dr_EPA_2005.xlsx` (2005–2020)
- `dr_EPA_2021.xlsx` (2021–2025)
- `dr_EPA_2026.xlsx` (2026+, double CNAE-2009/2025 coding; record length 179 vs 176)

**Weights:** `FACTOREL`. For 2021–2023 the page provides annex files with base-2021 weights (`FACB2021`) as an alternative to base 2011 [H].

**Linking mothers and children** [H]
- Every period has:
  - `NPERS` (person number)
  - `RELPP` (relationship to the reference person)
  - `NCONY` (line number of the spouse or partner)
  - **`NPADRE`, `NMADRE`**: line number of the co-resident father and mother; "00" means none, or not living in the dwelling
- So every co-resident child can be attached to its mother within the dwelling. Non-co-resident children cannot.

**Other variables** [H]

| Variable | Coding |
|---|---|
| **Age** | 5-year groups only in the public file (`EDAD5` in 2005–2020; `EDAD1` in 2021+, still described as "grupos quinquenales") |
| Nationality | `NAC1` |
| Birthplace | region / country of birth; years of residence |
| Education | `NFORMA`. The 2005+ layout lists both CNED-2000 (codes 11–80) and CNED-2014 (01–81) codings; `EDADEST` is the age at which the highest level was completed |
| Occupation | `OCUP1`, **1 digit** |
| Contract | `DUCON1` (permanent / temporary, 2005+); `DUCON2`, `DUCON3` give detail; `DUCONT` in 1999–2004 |

**Sample:** about 65,000 dwellings and about 160,000 persons per quarter; each dwelling stays for 6 quarters on a rotating basis. Source: https://www.ine.es/daco/daco42/daco4211/epa0123.pdf [H]

---

## 6. Encuesta de Condiciones de Vida (ECV; Spain's EU-SILC)

**Pages and documents**
- Microdata and results page: https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176807&menu=resultados&idp=1254735976608 [H]
- Record design: https://www.ine.es/metodologia/t25/diseño_registro_ecv.pdf [H]
- Methodology: https://www.ine.es/daco/daco42/condivi/ecv_metodo.pdf [H]
- File-use guide: https://www.ine.es/daco/daco42/condivi/ecv_aprov_ficheros.pdf (linked, not read) [M]

**Files** [H]
- Cross-sectional, base 2013: 2008–2025 (2008–2011 recalculated retrospectively).
- Cross-sectional, base 2004: 2004–2012.
- Longitudinal 4-year panels: base 2004 (2004–05 … 2009–12) and base 2013 (2008–11 … 2022–25).
- File types: D (household register), H (household), R (person register), P (person interview, 16+).

**Break in 2013** [H]
- From base 2013, income comes from administrative registers (tax agency AEAT, Social Security, and the regional tax authorities of Navarra and Bizkaia).
- Base 2004 income is not comparable with base 2013.

**Variables useful for fertility analysis** (from the record design) [H]

| Purpose | Variables |
|---|---|
| Household linkage | `RB220` / `RB230` / `RB240`: IDs of the father, mother and partner in the household, so children can be linked to co-resident parents |
| Demographics | `RB070` (month of birth); `RB080` (year of birth; people aged 85+ are top-coded to survey year minus 86); `RB090` (sex); `PB190` (legal marital status); `PB200` (consensual union); `PB210` (country of birth, grouped); `PB220A` (nationality) |
| Income | `HY020` (disposable household income) and `HY010` (gross household income), both for the year before the survey |
| Housing | `HH021` (tenure); `HH031` (year of contract or purchase); `HH060` / `HH070` (rent and housing costs); `DB100` (degree of urbanisation) |
| Education and work | `PE040` (education level); `PL031` (activity status); `PL051` (occupation); `PL140` (contract type) |
| Childcare | `RL010`–`RL070` (childcare hours and childcare weight) |
| Weights | `DB090` (household cross-sectional); `RB050` (person cross-sectional); `PB040` (person 16+) |

**Sample** [H]
- 2004 design: 16,000 dwellings in 2,000 census sections.
- ECV 2025: about 72,000 persons, 4-year rotating panel.
- Fieldwork Feb–May 2025; income refers to the previous calendar year.
- Source: https://www.ine.es/dyngs/Prensa/ECV2025.htm

**Revision:** in March 2026 INE revised `HS200` in the 2022 data [H, from the microdata page].

**Gap:** the ECV has no birth-history or children-ever-born module. Fertility can only be inferred from co-resident children [M].

---

## 7. Published MNP tables of births by covariates
Sources: API `TABLAS_OPERACION/MNPN`; INEbase "Resultados detallados" pages [H]

**Coverage**
- Detailed Tempus tables cover **2009–2025**.
- 1996–2008 are PC-Axis tables on INEbase.
- Historical series go back to 1941 or 1975 (6506–6527).

| Content | Table IDs | Years |
|---|---|---|
| Month × mother's age × sex | 31932 | 2009+ |
| Mother's age × birth order | 31949–31951 | 2009+ |
| Marital status × order | 31953–31955 | 2009+ |
| Nationality (Spanish / foreign) × age group × marital status | 31978 | 2009+ |
| Country of birth (Spain / abroad) × age group × marital status | 31982, 77168 | 2009+ |
| Nationality × mother's age × other parent's age group | 31994 | 2009+ |
| Same, by country of birth | 32006, 77169 | 2009+ |
| **Mother's and other parent's education (CNED-2014) × age group** | **32010–32012** | **2016–2023** |
| **Parents' occupation** | **32466–32468** | **2016–2023** |
| **Parents' activity status** | **32463–32465** | **2016–2023** |
| Mother's nationality, detailed country | 58929, 58931 | 2009+ |
| **Mother's country of birth, detailed countries** | **58930, 58932** | 2009+ |
| Births by completed years, mother's birth year (cohort) and order | 60517, 60519 (tpx) | see table |

There is **no published ICF by mother's country of birth** in either MNP or IDB [M-H]. It would have to be computed from microdata plus ECP table 56938 (country-of-birth groups × single age).

---

## 8. R tooling

**ineapir** [H]
- CRAN 0.2.6 (published 2026-07-08); maintainer David Crespo (INE); licence EUPL-1.2.
- Sources: https://cran.r-project.org/web/packages/ineapir/index.html ; https://github.com/es-ine/ineapir
- Main functions:
  - `get_data_table(idTable, filter, nlast, dateStart, dateEnd, det, tip, lang, validate, verbose, unnest, metanames, metacodes)`
  - `get_data_series()`
  - the `get_metadata_*` family
  - `get_filter_shortcuts`
- Imports httr and jsonlite.
- It wraps the same Tempus API, so the volume restriction in 0.2 still applies to big tables; filtering is the documented route [M].

**MicroDatosEs** [H]
- CRAN 0.8.15 (2023-11-24); Carlos J. Gil Bellosta.
- Source: https://cran.r-project.org/web/packages/MicroDatosEs/index.html
- Readers include EPA 2005 (`epa2005`), census 2010 (`censo2010`), padrón 2016 (`padron2016`), deaths 2011 (`defun2011`), the wage structure survey 2010 (`ees2010`) and the household budget survey 2011 (`epf.2011.*`).
- **No MNP-births or EF reader.**
- Not updated since 2023, so it may not match the EPA 2026 layout [M].

**inedemogR** [M]
- On CRAN; builds on ineapir for demographic series. Not tested.

**Reading microdata directly**
- MNP 2016+ and EF 2018 zips ship `.RData` (and for MNP 2025, parquet), so no parser is needed [H].
- Pre-2016 MNP files are fixed-width. The layouts (DOC/XLS) must be turned into `readr::read_fwf` column specs.
- Pre-2016 layouts and the EF 1985/1999 layouts are DOC/XLS/TXT, partly with cp850 file names in the zips (I hit this when unzipping) [H].

**Bulk CSV:** `jaxiT3/files/t/es/csv_bdsc/{id}.csv` (Tempus tables) and `jaxi/files/tpx/es/csv_bdsc/{tpx}.csv` (PC-Axis tables) can be read with `readr`/`data.table` [H].

---

## 9. Biggest gaps and comparability risks

1. **MNP layout breaks in 1980, 1996, 2007 and 2016.**
   - Country of birth exists only from **2007**; nationality only from **1996**.
   - Mother's education is absent before 2007.
   - Occupation coding changes in 2007 (13 mixed codes) and 2016 (CNO-11 major groups).
   - Marital status before 1980 is only "legitimacy".
2. **Education, occupation and activity in MNP 2016+ are administratively assigned, not reported.**
   - Their coverage changed in 2022: education extended to all ages, and "no consta" fell from about 12–17% to about 4%.
   - There are visible category jumps in 2018.
   - The 2024 and 2025 microdata have these fields 100% blank. Timing of back-filling is **[U]**.
   - The 2007–2015 bulletin-based education has a different classification and, per INE, very high non-response. 2007–2015 and 2016+ cannot be pooled without harmonisation.
3. **Cohabitation and previous-child variables are degraded since Oct 2015.** The ANDES hospital registration (about 55% of births) does not collect them:
   - `PHECHO` is about 80% blank in 2023–2025
   - `DONDEP` is 39–53% blank
   - previous-child dates are recovered by linkage only for 2016+, with microdata republished in 2024. Older downloads differ
4. **Intergenesic interval:** before 2007 it exists only for married mothers, and in years before 1996.
5. **2025 Padrón-sourced variables:** nationality, country of birth and residence now come from the Padrón, a possible break between 2024 and 2025.
6. **IDB indicator coverage:**
   - the nationality split exists only from 2002
   - there are no rates by country of birth, education or marital status
   - there are no male fertility indicators
   - there are no cohort completed-fertility tables
7. **Denominator breaks:**
   - IDB used intercensal estimates with a 1 July mean up to 2020, then Censos anuales with the average of 1 Jan stocks from 2021
   - municipal indicators used the Padrón for 2014–2020
   - the Padrón Continuo statistics stopped at 1 Jan 2022
   - ECP tables by country of birth × single age start in 2002
   - consistency of the ECP 1971–2020 series with the denominators the IDB used is **[U]**
8. **Census fertility question:** present in 1981 (ever-married women), 1991 and 2011 only; **absent in 2001** [M] **and 2021** [H]. The 2021 census only has co-resident children.
9. **Encuesta de Fecundidad:**
   - only 5 editions (1977, 1985, 1999, 2018, 2025)
   - universes differ (ever-married 15–49; women 18–49; women 15–49; men and women 18–55)
   - no INE microdata for 1977 (WFS archive access **[U]**)
   - men's samples are small (2,619 in 2018; 2,235 in 2025) and national only
   - EF 2025 definitive results are due 17 Dec 2026; **microdata timing unknown**
10. **EPA and ECV** only identify **co-resident** children.
    - EPA public files give age only in 5-year groups and occupation at 1 digit.
    - ECV income has a base-2004/2013 break, and income refers to the year before the survey.
11. **Anonymisation:**
    - MNP suppresses municipalities under 10k inhabitants (about 17.5% of 2025 births have no residence municipality) and groups rare countries
    - Census 2011 recodes municipalities under 20k; Census 2021 under 10k
    - EF 2018 hides CCAA for men
12. **Access mechanics:** large Tempus tables fail with a volume-restriction message (`tv=` filters or bulk CSV needed). EF results are mostly PC-Axis tables that are not in the Tempus API.
13. **Some original INE documents are no longer online** (2001 and 2011 census questionnaire and project PDFs). Some claims above rely on a regional copy (Eustat) or search snippets and are marked [M].
