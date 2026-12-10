# Census microdata layouts (notes for the None/Fewer work)

Read on 8 December 2026 from INE's record designs in `data-raw/census/`.

## 1991, 2% sample (`cen91_per_2.zip` → `MUES02.PERSONAS.TXT`)

Fixed width. Positions are 1-based.

| Field | Positions | Notes |
|---|---|---|
| `SEXO` | 8 | 1 man, 6 woman |
| `MES` | 9–10 | Month of birth |
| `FECHA` | 11–13 | Year of birth, counted backwards: 001 = 1991, 002 = 1990 … 100 = 1892, 999 = 1891 or earlier |
| `NACION` | 14 | Nationality: 1 Spanish, 2 Spanish and other, … |
| `ECIV` | 20 | Marital status |
| `NACINB` | 21 | Place of birth; 6 = abroad |
| `ESREAL` | 55–56 | Education completed |
| `HIJOS` | 57 | Children ever born. Blank = man, or woman with no children; 0 = living in a collective household (not asked); 1–7; 9 = eight or more |
| `EDAD` | 71–73 | Age |
| `FE` | 93–99 | Weight, 3 integers and 4 decimals with no separator (about 50 in the 2% file) |

## 2011 (`cen11_personas_nacional.zip` → `MicrodatosCP_NV_per_nacional_3VAR.txt`, 1.16 GB)

Layout in `cen11_personas_layout.xls`.

| Field | Positions | Notes |
|---|---|---|
| `FACTOR` | 20–33 | Weight, 3 integers, a point and 10 decimals |
| `MNAC`, `ANAC` | 34–35, 36–39 | Month and year of birth |
| `EDAD` | 40–42 | Age |
| `SEXO` | 43 | 1 man, 6 woman |
| `NACI` | 44–46 | Country of nationality |
| `CPAISN` | 47–49 | Country of birth |
| `CPRON` | 50–51 | Province of birth; blank if born abroad |
| `ANOE` | 67–70 | Year of arrival in Spain |
| `ECIVIL` | 111 | 1 single, 2 married, 3 widowed, 4 separated, 5 divorced |
| `ESREAL` | 113–114 | Education completed |
| `HIJOS` | 120 | Has the woman had children: 1 yes, 2 no; blank for men and under-16s |
| `NHIJOS` | 121–122 | Number of children, 01–99 |
| `CON_NORDEN` | 190–191 | Partner's line number in the household |
| `ESTUCON` | 263 | Partner's education (grades) |
