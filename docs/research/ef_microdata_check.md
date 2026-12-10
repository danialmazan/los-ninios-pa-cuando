# INE Encuesta de Fecundidad (EF): release timing and EF 2018 migrant-origin variables

Checked on 2026-12-08. Confidence levels: **High** means read on an official INE or BOE page or file. **Medium** means a secondary source, a server header or an inference. **Unverified** means not confirmed.

Note on access: ine.es pages were fetched with curl, because WebFetch failed with a certificate error. PDFs were converted to text locally.

---

## 1. EF 2018: release dates

| Item | Date | Evidence | Confidence |
|---|---|---|---|
| (a) Provisional results ("Datos avance") | **28 Nov 2018** | Press release dated 28 Nov 2018, which says "Los resultados detallados definitivos se publicarán en abril de 2019" — https://www.ine.es/prensa/ef_2018_a.pdf. The EF 2018 methodology, section 10.1 (p. 38), also says the avance was released on 28 Nov 2018 — https://www.ine.es/metodologia/t20/fecundidad2018_meto.pdf | High |
| (b) Definitive or detailed results | **9 Apr 2019** | Press release dated 9 Apr 2019 — https://www.ine.es/prensa/ef_2018_d.pdf. The INEbase EF results page, "Encuesta 2018" tab, shows "Año 2018 Publicado: 09/04/2019" — https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177006&menu=resultados&idp=1254735573002. Methodology section 10.2 (p. 38) gives the same date. | High |
| (c) Microdata files | **9 Apr 2019, the same day as the definitive results** | The methodology, section 10.3 "Ficheros de microdatos" (p. 39), says: "El 9 de abril de 2019, se publicaron también los ficheros finales de microdatos" — https://www.ine.es/metodologia/t20/fecundidad2018_meto.pdf | High |

**Answer:** the microdata were released **together with** the definitive results, not later.

Supporting evidence:
- **HTTP Last-Modified headers.** Read with `curl -I`. These support the date but are not an official statement, so confidence is **Medium**.
  - `https://www.ine.es/ftp/microdatos/fecun/dr_EFhogar_2018.xlsx` shows Tue, 09 Apr 2019 09:00:05 GMT. That is 11:00 CEST, INE's usual release time. The press release PDF `ef_2018_d.pdf` shows 09 Apr 2019 09:00:00 GMT.
  - The questionnaires `fecundidad2018_cues_mujer.pdf` and `_hombre.pdf` show 09 Apr 2019 09:00:06 and 09:00:04 GMT.
  - The other files were replaced later, so their headers do not show the original date:
    - `Mujeres_Individual.zip` and the other data zips: 10 Jun 2026.
    - `dr_EFindividual_2018.xlsx`: 28 Oct 2022. This matches the page notice that OCU15P1, OCU15P2 and OCUPAR were corrected on 28/10/2022.
    - `dr_EFhijos_2018.xlsx`: 19 Mar 2025.
  - The methodology PDF itself shows 25 Apr 2019.
- **Secondary source.** Esteve & Treviño, *Perspectives Demogràfiques* no. 15 (April 2019), opens with "El Instituto Nacional de Estadística acaba de publicar los microdatos de la Encuesta de Fecundidad de 2018" — https://ddd.uab.cat/pub/worpap/2019/204270/perdem_a2019m04n015iSPA.pdf. Confidence **Medium**.
- **Not checked:**
  - The directory listing of `https://www.ine.es/ftp/microdatos/fecun/` returns HTTP 403, so no listing is available.
  - **Wayback Machine:** the CDX API returned 503 "Temporarily Offline" on three attempts. The availability API returned no snapshot of `Mujeres_Individual.zip` near 2019-04-15. No archived copy of the microdata page from 2019–2020 was checked.
  - Neither 2018 press release mentions microdata.
  - The INE "novedades" archive was not checked separately. The methodology statement makes it unnecessary.

---

## 2. EF 2025: microdata timing and release contents

### Official statements on when the microdata will be published

1. **The INE standardized methodological report (IME) for the EF**, last updated 24/09/2026 and disseminated 29/09/2026. Section 10.4 says: "El fichero de microdatos anonimizado de la EF 2025 estará disponible en la página web del INE cuando se publiquen los resultados definitivos de la encuesta." Sections 10.5 and 11 say the same for the methodology and for the sampling errors. Source: https://www.ine.es/dynt3/metadatos/es/RespuestaDatos.htm?oe=30317 — **High**.
2. **INE Plan de Actuación 2026**, section IV.1, objective 1.4.1(e), p. 35: "Publicar el fichero de microdatos de la Encuesta de Fecundidad 2025 antes del 31 de diciembre de 2026." The monitoring indicator is "Fecha de publicación de microdatos de la Encuesta de Fecundidad 2025." Source: https://www.ine.es/ine/planine/Plan_actuacion_2026.pdf — **High**.
3. **Programa anual 2026 of the PEN 2025-2028**, approved by Real Decreto 55/2026 (BOE no. 31, 4 Feb 2026, BOE-A-2026-2555), entry "9884 Encuesta de Fecundidad" (PDF p. 238, around BOE p. 17787–17788). Among the 2026 work items: "Elaboración de tablas de explotación y publicación de los resultados definitivos y de los ficheros de microdatos en el último trimestre del año 2026." Source: https://www.boe.es/boe/dias/2026/02/04/pdfs/BOE-A-2026-2555.pdf — **High**.
4. **IOE record 30317** lists the dissemination type as "Fichero de microdatos, Internet". It shows the EF is in the PEN 2025-2028 (code 9884) and in the Programa anual 2026 with a dissemination calendar — https://www.ine.es/dyngs/IOE/operacion.htm?numinv=30317 — **High**.
5. **INE Calendario 2026** (last updated 27 Nov 2026) has no microdata entries at all; "micro" does not appear anywhere on the page. It lists 29 Sep for the EF provisional results and 17 Dec for the definitive results — https://www.ine.es/dynt3/Calendario/calenHTML.htm. So there is **no dated microdata announcement**.
   - That the microdata will appear on **17 Dec 2026 itself** is an inference. It rests on the IME statement and the 2018 precedent. **Medium**.
6. **Not found:**
   - No separate INE microdata calendar.
   - No Programa anual 2027 or Plan de Actuación 2027. Probes of `dictamen_PA2027.pdf`, `calendario2027.pdf` and `Plan_actuacion_2027.pdf` returned 404. Search snippets suggest the CSE discussed the PA2027 draft in Oct 2026; **Unverified**.
   - The annex calendars in the Plan de Actuación 2026 and in `calendario2026.pdf` are images, so they were not text-searchable.
7. **Not yet online:**
   - The EF 2025 layout files (`dr_EFindividual_2025.xlsx/.zip`) and the methodology (`fecundidad2025_meto.pdf`) return 404.
   - The **EF 2025 questionnaires are already online**: https://www.ine.es/metodologia/t20/fecundidad2025_cues_mujer.pdf (Last-Modified 26 Oct 2026) and `..._cues_hombre.pdf`.

### What the 29 Sep 2026 provisional release contained

Sources:
- Press release: https://www.ine.es/dyngs/Prensa/pEF2025.htm
- Annex tables: https://www.ine.es/prensa/anexo_tablas/es/pEF2025.xlsx
- INEbase "Encuesta 2025" tab, with table indexes at:
  - `https://www.ine.es/dynt3/inebase/index.htm?padre=13753` (women, absolute figures)
  - `padre=13766` (women, relative figures)
  - `padre=13780` (men, absolute figures)
  - `padre=13792` (men, relative figures)

The release has **national results only** (no breakdown by region), for women and men aged 18–55. Each set has the same 18 tables, in absolute and relative figures, giving **72 tables** (jaxi tpx 80339–80410). **High**.

The 18 tables, by chapter:
- **Características demográficas (3):** number of children by age; by nationality; by marital status.
- **Características sociales (3):** number of children by employment situation; by completed education; by income level.
- **Características de la pareja (1):** has children or not, by relationship situation and age.
- **Fecundidad (11):**
  - main reason at first child, by age;
  - main reason for not having children (not pregnant, childless), by age;
  - fewer children than desired, by main reason and age;
  - number of children by intention to have children in the next 3 years, by age;
  - main reason for no intention, by age;
  - main reason for intention, by age;
  - has children or not, by desired number of children and age;
  - childless and not wanting children, by main reason and age;
  - incentive to childbearing demanded from the state, by age;
  - ever tried to conceive, by assisted reproduction use and type, by age;
  - assisted reproduction users, by type and age at first treatment.

The men's versions are worded slightly differently, referring to a female partner not being pregnant.

The **only origin variable** in these tables is **nationality**. There is no country of birth. The press release text compares "españolas" and "extranjeras".

Sample: 14,736 people (12,501 women, 2,235 men). Fieldwork ran from 29 Sep 2025 to 31 Mar 2026 (pEF2025 methodological note). **High**.

### What the 17 Dec 2026 definitive release is announced to contain

- The INE Calendario 2026 lists **17 Dec 2026: "Encuesta de Fecundidad — Datos definitivos. Año 2025"** — https://www.ine.es/dynt3/Calendario/calenHTML.htm — **High**.
- The pEF2025 press release says the definitive results "completarán la información de este avance con datos sobre la estructura y dinámica familiar, las relaciones de pareja, el embarazo actual, el control de la natalidad, el retraso o adelanto de la maternidad y la familia de origen de las personas entrevistadas", and that "Los resultados detallados definitivos se publicarán en diciembre de 2026" — **High**.
- According to the IME, the **microdata file, the methodology and the sampling errors** will be published with the definitive results — **High** as a stated plan.
- The Programa anual 2026 schedules the definitive results and microdata files for Q4 2026 — **High**.
- The exact table list for the definitive release is not published in advance. As an inference, it will probably mirror the 12 chapters of the 2018 detailed release (national results plus women by region). **Medium**.

---

## 3. EF 2018 individual microdata: origin variables

Source: `dr_EFindividual_2018.xlsx`, sheet "Diseño", with codes in Tablas1, Tablas3 and Tablas12 — https://www.ine.es/ftp/microdatos/fecun/dr_EFindividual_2018.xlsx. The same layout is used for the women's and men's files. All variables below were confirmed in the women's CSV. **High** throughout.

**Code lists:**
- **T_NACIM:** 1 = España, 2 = Otro país.
- **T_NAC:** 1 = Española, 2 = Extranjera, 3 = Española y otra.
- **T_PAIS:** INE 3-digit country codes, with 108 = España. The first digit gives the continent: 1xx Europe, 2xx Africa, 3xx Americas (301–302 USA/Canada, 303 Mexico, 310–329 Central America and Caribbean, 340–351 South America), 4xx Asia, 5xx Oceania. Codes x99 mean "Otros países de …".
- **T_SINO:** 1 = Sí, 6 = No.

### Respondent

| Variable | Meaning |
|---|---|
| `NACIM` | Place of birth (T_NACIM) |
| `PNACIM` | Country of birth (T_PAIS) |
| `MESLLEG`, `ANOLLEG` | Month and year she **last** established residence in Spain. Blank if born in Spain. |
| `NAC`, `PNAC` | Nationality and country of nationality |
| `NACESPNACIM` | Spanish nationality since birth (T_SINO) |
| `PNACNACIM` | Country of nationality at birth |
| `MESN`, `ANON`, `EDAD` | Month and year of birth, and age |

Age at arrival is not stored as a variable. It can be derived from `ANOLLEG`/`MESLLEG` minus `ANON`/`MESN`. In the women's file there are no missing values among the foreign-born.

### Father's and mother's country of birth and nationality: YES, with a large caveat

The parents block ("Padres") covers up to **two parental figures**, "Persona 1" and "Persona 2". These are the figures she lived with for most of her childhood: biological or adoptive parent, parent's partner, grandparent, and so on. Persona 1 and Persona 2 are not fixed as father and mother; use `SEXOP1/SEXOP2` and `REP1/REP2` to tell them apart.

| Variable (P1; P2 analogous) | Meaning |
|---|---|
| `CONVIVEP1` | T_SINOP: 1 = lives in her household, 6 = no, 9 = "No tengo una figura paterno/materna o No deseo contestar" |
| `REP1` | T_REP: 01 = biological/adoptive parent, 02 = parent's partner, 03 = grandparent, 04 = sibling, 05 = uncle/aunt, 06 = other relative, 07 = non-relative |
| `SEXOP1` | Sex (1 = man, 2 = woman) |
| `MESNP1`, `ANONP1`, `EDADP1` | Birth date and age |
| **`NACIMP1`** | **Place of birth (1 = Spain, 2 = other country)** |
| **`PNACIMP1`** | **Country of birth (T_PAIS)** |
| `MESLLEGP1`, `ANOLLEGP1` | Arrival in Spain (`ANOLLEGP1` = 9999 means never resided in Spain) |
| `EDADLLEGP1` | Age at arrival, filled when the date is unknown |
| **`NACP1`, `PNACP1`** | **Nationality and country of nationality** |

Also in the block: `ESTUDIOSP1`, `SITLAB15P1`, `OCU15P1`, `VIVACTP1`, and others. The other family-of-origin variables are `CONVI15PADRE`, `CONVI15MADRE`, `TIPOFAMORIG`, `NHERMANOS/NHERMANAS`, `MAMPRIMHIJO` and `DIVORPADRES`.

**Caveat, observed in the women's file:**
- **5,124 of the 14,556 women (35.2%; 34.8% weighted)** have `CONVIVEP1 = 9`, and **all** parental-figure variables for Persona 1 are blank.
- The share rises steeply with age: 8.5% at ages 18–24, 20.5% at 25–29, 34.9% at 30–34, about 40% at 35–44, and 44.2% at 50–55.
- Yet 89% of all women report living with both father and mother until age 15 (`CONVI15PADRE = CONVI15MADRE = 1`).
- So code 9 mostly reflects **non-response or skipping**, not a true absence of a parental figure. This interpretation is an inference (**Medium**); the counts themselves are **High**.
- Persona 2 is blank for 6,284 women, either because there is no second figure or because of the same skip.
- Among **Spain-born women (12,808)**:
  - 7,439 have both figures' birthplace;
  - 972 have one;
  - **4,397 (34%) have none**.
- The 2025 questionnaire keeps the same block and the same code 9, now worded "No he convivido con una figura paterna/materna o No deseo contestar → pasar a 4.1" (https://www.ine.es/metodologia/t20/fecundidad2025_cues_mujer.pdf, p. 9). So the same issue is likely in 2025. **Medium**.

### Partner's country of birth: YES, for the current partner

The current partner can be co-resident or not (`SITSENTI` 2 or 3). Variables:

| Variable | Meaning |
|---|---|
| `NACIMPAR` | Partner's place of birth (T_NACIM) |
| `PNACIMPAR` | Partner's country of birth (T_PAIS) |
| `MESLLEGPAR`, `ANOLLEGPAR` | Partner's arrival in Spain |
| `NACPAR`, `PNACPAR` | Partner's nationality and country of nationality |
| `NACESPNACIMPAR` | Partner has had Spanish nationality since birth |
| `PNACNACIMPAR` | Partner's country of nationality at birth |

Also available: `SEXOPAR`, `ANONPAR`, `ECPAR`, `ESTUDIOSPAR`, and others.

In the women's file:
- 10,717 women have a partner: 8,808 co-resident and 1,909 not co-resident.
- 1,127 of those partners were born abroad.
- Among the 1,249 foreign-born women who have a partner, 728 partners were born abroad and 521 in Spain.

**Ex-partners (EXP1–EXP4) have no country of birth in 2018**; only birth date and sex are recorded. The **2025 questionnaire adds the ex-partner's country of birth** (question c.2, p. 17, for up to 2 previous unions). **High** for the questionnaire; how this will appear in the 2025 microdata is **Unverified**.

### Other files

- **Children file** (`dr_EFhijos_2018.xlsx`): has each child's `NACIMH`, `PNACIMH`, `ANOLLEGH`, `NACH` and `PNACH`.
- **Household file** (`dr_EFhogar_2018.xlsx`): has no birthplace variables.
- Source: https://www.ine.es/ftp/microdatos/fecun/ — **High**.

---

## 4. EF 2018 women: unweighted counts of foreign-born women

Source: women's individual file, `EF_IndvMujeres_2018.csv` inside https://www.ine.es/ftp/microdatos/fecun/Mujeres_Individual.zip. It has **14,556 women aged 18–55**.

Definitions:
- **Foreign-born** means `NACIM = 2`. There are **1,748** (18.6% weighted).
- **Age at arrival** = `ANOLLEG − ANON`, minus 1 if `MESLLEG < MESN`.
- Arrival refers to the **last** time she established residence in Spain.

| Region of birth (`PNACIM`) | Total | Arrived before 15 | Arrived at 15+ |
|---|---:|---:|---:|
| Latin America & Caribbean (303–399) | 913 | 156 | 757 |
| – of which South America (340–351, 399) | 751 | 131 | 620 |
| – of which Mexico, Central America, Caribbean (303–329) | 162 | 25 | 137 |
| EU-28 excl. Romania, incl. UK | 244 | 100 | 144 |
| Morocco (228) | 199 | 36 | 163 |
| Romania (128) | 164 | 19 | 145 |
| Other Europe, non-EU | 100 | 25 | 75 |
| Other Africa | 61 | 7 | 54 |
| Asia & Oceania | 58 | 15 | 43 |
| USA & Canada (301–302) | 9 | 4 | 5 |
| **Total** | **1,748** | **362** | **1,386** |

Further breakdowns:
- **Top countries of birth:** Morocco 199, Ecuador 189, Romania 164, Colombia 148, Venezuela 93, Argentina 78, France 70, Peru 69, Bolivia 59, Dominican Republic 55.
- **Age at arrival:** 0–5: 153; 6–9: 89; 10–14: 120; 15–17: 77; 18–24: 429; 25–34: 572; 35–55: 308.
- **Women who arrived before 15, by current age:** 18–24: 130; 25–29: 50; 30–34: 29; 35–39: 28; 40–44: 31; 45–49: 37; 50–55: 57.
- **Second generation**, defined as born in Spain with at least one parental figure born abroad (`NACIMP1` or `NACIMP2` = 2):
  - **201 women**, of whom 41 have both figures born abroad;
  - 199 of the 201 involve a biological or adoptive parent, or a co-resident figure;
  - by the region of the foreign-born figure: Europe 79, Africa 60, Americas 54, Asia 8;
  - by current age: 18–24: 80; 25–29: 34; 30–34: 19; 35–39: 24; 40–44: 17; 45–49: 10; 50–55: 17;
  - this is a **lower bound**, because of the 35% of women with missing parental data described in section 3.
- **Foreign-born women whose known parental figures were all born in Spain:** 106. These could be, for example, children of Spanish emigrants or adoptees.

All counts are **High**, computed directly from the official file with R/data.table. The regional groupings are my own, built from INE country codes.

---

## Could not confirm

- A Wayback Machine capture of the microdata page or files from 2019–2020. The service was offline or returned no snapshot. This is not needed, given the methodology statement.
- An exact **microdata date** for EF 2025. The calendar does not list microdata. Official documents say "with the definitive results" and "before 31 Dec 2026"; 17 Dec is an inference.
- The EF 2025 microdata layout, and whether its variable names and codes match 2018. Not yet published; **Unverified**.
- The Programa anual 2027 or Plan de Actuación 2027. Not found.

## Local files

- Layout files kept in `/private/tmp/claude-501/s/289616744577/scratchpad/ef_check/micro/`:
  - `dr_EFindividual_2018.xlsx`
  - `dr_EFindividual_2018.json` (from the zip)
  - `dr_EFhogar_2018.xlsx`
  - `dr_EFhijos_2018.xlsx`
  - text dumps `diseno.txt` and `tablas13.txt`
- The microdata zip, the extracted CSV and the BOE PDF were deleted.
- Count scripts: `/private/tmp/claude-501/s/289616744577/scratchpad/scripts/final_ef.R` and `/private/tmp/claude-501/s/289616744577/scratchpad/scripts/parents2_ef.R`.
