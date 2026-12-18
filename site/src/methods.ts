import type { Lang } from "./i18n";

/** The text of the methodology page. Its numbers are {tokens} or come in `n`, both from the pipeline's exports. */
export interface Numbers {
  tfrYears: string; tfrDiff: string; ageYears: string; ageDiff: string; birthYears: string; cohorts: string; cohortDiff: string;
  noneOff: string; noneRaw: string; threeOff: string; womenFew: string; womenMany: string; marginLow: string; marginHigh: string;
  fewerMothers: string; surveyYears: string; surveyMean: string; surveyMax: string; survey25Years: string; survey25Mean: string; survey25Max: string;
  surveyShares: string; surveyDiff: string;
}
/** A paragraph, a list of terms, a list of points or one of the page's tables. */
export type Block = string | { terms: [string, string][] } | { points: string[] } | { table: "sources" | "adjusted" | "backtest" | "checks" | "files" };
export interface Section { id: string; title: string; blocks: Block[] }
export interface MethodsText {
  title: string; dek: string; contents: string; back: string; sections: (n: Numbers) => Section[];
  sources: { head: [string, string, string]; census: (y: number) => string; adjusted: (years: number[]) => string; range: (a: number, b: number) => string };
  adjusted: { caption: string; born: string; arrow: string };
  backtest: { caption: string; source: string; rows: [string, string, string] };
  checks: { caption: string; head: [string, string, string]; years: (n: string) => string; cohorts: (n: string) => string; shares: (n: string) => string; ages: (v: string) => string; points: (v: string) => string; exact: string; rows: string[] };
  files: { names: Record<string, [name: string, use: string]>; licences: Record<"INE" | "Eurostat" | "CC", string>; on: (date: string) => string; files: string; cite: string };
}

const es: MethodsText = {
  title: "Metodología y fuentes",
  dek: "De dónde salen los datos, qué cálculos hacemos con ellos y qué no pueden decir.",
  contents: "En esta página", back: "Volver al artículo",
  sections: (n) => [
    { id: "leer", title: "Cómo leer los gráficos", blocks: [
      { terms: [
        ["Observado", "Datos de un registro, un censo o una encuesta, sin corregir. Se dibujan con línea continua o color liso."],
        ["Modelizado", "Datos ajustados con un cálculo, porque sin ajustar darían una imagen equivocada. Se dibujan con línea discontinua o con rayas."],
        ["Sin dato", "El dato no existe o aún no se ha publicado. Lo decimos, y nunca lo contamos como cero."],
        ["Componente", "Reparte un cambio en partes que suman el total. Dice cuánto aporta cada una, no por qué ocurre."],
        ["Asociación", "Dos cosas van unidas. Eso no demuestra que una sea la causa de la otra."],
      ] },
      "Ningún gráfico demuestra una causa.",
    ] },
    { id: "hijos-por-mujer", title: "Hijos por mujer", blocks: [
      "La cifra nacional es la oficial del INE, de 1975 a {latest_year}. Para los años anteriores usamos la Human Fertility Database, que empieza en 1922; son menos precisos. Las cifras de otros países son de Eurostat, salvo las de Japón y Corea del Sur, que son de la Human Fertility Database.",
      "Los datos por edad, por orden del hijo y por lugar de nacimiento los calculamos nosotros: dividimos los nacimientos de madres residentes en España entre las mujeres de cada edad. Para comprobar el método, calculamos así también la cifra nacional. Sale casi igual que la del INE (más abajo, en «Comprobaciones»).",
      "El nivel de reemplazo, {replacement}, es el que se usa para los países con poca mortalidad. No es un cálculo para España.",
      "El gráfico de los nacimientos reparte la diferencia entre dos años en tres partes: cuántas mujeres hay de 15 a 49 años, qué edades tienen y cuántos hijos tienen a cada edad. Cambiamos las tres de un año al otro, una detrás de otra y en todos los órdenes posibles, y hacemos la media de lo que aporta cada una.",
    ] },
    { id: "retraso", title: "La cifra sin el efecto del retraso", blocks: [
      "Usamos el método de Bongaarts y Feeney. Se aplica por separado a los primeros hijos, a los segundos y así sucesivamente: la cifra del año se divide entre 1 menos lo que está subiendo la edad media. Si la edad media al primer hijo sube 0,1 años en un año, se divide entre 0,9.",
      "La franja va del menor al mayor de dos cálculos: uno con la subida de cada año y otro con la subida media de tres años. En 1976, 2024 y 2025 solo hay uno, porque faltan datos de los años anteriores o siguientes.",
      "Sirve para ver cuánto pesa el retraso en la cifra de cada año. No predice cuántos hijos acabarán teniendo las mujeres.",
    ] },
    { id: "al-final", title: "Hijos al final de la etapa fértil", blocks: [
      "Son mujeres nacidas en España, y contamos sus hijos biológicos. Cada año de nacimiento tiene una sola fuente:",
      { table: "sources" },
      "Las encuestas de 2018 y 2025 recogen menos hijos que el registro de nacimientos, y más mujeres sin hijos que el censo. Para corregirlo, damos más peso a las mujeres con más hijos, lo justo para que la media de cada año de nacimiento coincida con la del registro. Las nacidas en 1970–1973 están en las dos encuestas: las juntamos, cada una según su número de mujeres, y ajustamos las dos a la vez. Así cambian los datos, de cada 100 mujeres:",
      { table: "adjusted" },
      "Para probar el método, lo aplicamos también a las nacidas en 1962–1966, que están en la encuesta de 2018 y en el censo de 2011:",
      { table: "backtest" },
      `Las mujeres sin hijos quedan a ${n.noneOff} puntos del censo; sin el ajuste, a ${n.noneRaw}. Las de tres hijos o más salen ${n.threeOff} puntos por encima.`,
      `De cada año de nacimiento hay entre ${n.womenFew} y ${n.womenMany} mujeres en las encuestas. Por azar, el porcentaje de un solo año puede desviarse unos ${n.marginLow} puntos donde hay más mujeres, y hasta ${n.marginHigh} donde hay menos.`,
      "Para separar [fewer:menos] de [none:ninguno] comparamos dos años de nacimiento. Calculamos cuánto cambia la media por el porcentaje de mujeres que tienen algún hijo, y cuánto por los que tienen después del primero. Como con los nacimientos, hacemos la media de todos los órdenes posibles.",
    ] },
    { id: "sin-hijos", title: "Sin hijos a cada edad", blocks: [
      "Contamos los primeros hijos del registro de nacimientos según el año en que nació la madre, y los dividimos entre las mujeres nacidas en España ese año. Así sabemos cuántas son madres a cada edad.",
      `El registro anota como primeros algunos hijos que no lo son, y por eso salen madres de más. El censo de 2011 permite medir cuántas: entre las nacidas en 1974–1979 cuenta un ${n.fewerMothers} % menos de madres que el registro. Hasta las nacidas en 1979, cada año de nacimiento lleva su propia corrección. Desde 1980 usamos la media de 1974–1979, porque en 2011 aún eran jóvenes.`,
      `Lo comparamos con la encuesta de 2018 en ${n.surveyYears} años de nacimiento. A los 35 años, la diferencia media es de ${n.surveyMean} puntos, y la mayor en un solo año, de ${n.surveyMax}. Con la encuesta de 2025, en otros ${n.survey25Years} años de nacimiento, la diferencia media es de ${n.survey25Mean} puntos, y la mayor, de ${n.survey25Max}.`,
      "Los hijos por mujer hasta cada edad que aparecen en «Tu año» salen del registro y no necesitan esa corrección.",
    ] },
    { id: "estudios", title: "Estudios", blocks: [
      "Son mujeres nacidas en España, al final de su etapa fértil, según los estudios que tenían cuando se les preguntó. Los datos son de los censos hasta las nacidas en 1966, y de las encuestas de 2018 y 2025 ajustadas para las nacidas en 1967–1980.",
      "Para saber cuánto sube el total por los estudios, separamos dos cambios: el de la proporción de mujeres con cada nivel y el que hay dentro de cada nivel.",
      "Tener más estudios va unido a no tener hijos, pero eso no demuestra que sea la causa.",
    ] },
    { id: "extranjero", title: "Mujeres nacidas en el extranjero", blocks: [
      "El registro dice dónde nació la madre desde 2007; antes, solo su nacionalidad. Solo cuentan los hijos nacidos mientras la madre vive en España.",
      "Lo que suben la media nacional es la diferencia entre la cifra de todas las mujeres y la de las nacidas en España.",
      "En el gráfico por países juntamos tres años, y solo aparecen los países con al menos 1.000 nacimientos. Usamos grupos de cinco años de edad, porque no hay población por país y edad año a año.",
      "Para saber si la cifra baja porque cambian los países de origen, separamos ese cambio del que hay dentro de cada país.",
    ] },
    { id: "comunidades", title: "Comunidades autónomas", blocks: [
      "Los hijos por mujer y la edad media son los oficiales del INE. El porcentaje de nacimientos de madre nacida en el extranjero lo calculamos con los microdatos, según dónde vive la madre.",
    ] },
    { id: "querer", title: "Querer y tener", blocks: [
      "La encuesta pregunta cuántos hijos les gustaría o les habría gustado tener. La pregunta es comparable en 1999, 2018 y 2025; en 1985 fue otra, y no la usamos.",
      "Comparamos los hijos que quieren y los que tienen las mujeres de 40 a 49 años nacidas en España. Los que tienen los ajustamos en las tres encuestas. La de 1999 recoge muy pocas mujeres sin hijos, así que la ajustamos al censo de 2011, que incluye los mismos años de nacimiento. Las de 2018 y 2025, al registro.",
      "El ajuste da más peso a unas mujeres que a otras, así que también cambia un poco la media de los hijos que quieren.",
      "Los motivos son los que dan ellas. La lista de 2025 cambió un poco; cada motivo cuenta en el mismo grupo que en 2018.",
    ] },
    { id: "comprobaciones", title: "Comprobaciones", blocks: [
      "Comparamos nuestros cálculos con cifras ya publicadas. Si una diferencia pasa del límite que fijamos, los datos no se publican.",
      { table: "checks" },
    ] },
    { id: "limites", title: "Límites", blocks: [
      { points: [
        "Los datos dicen qué ha cambiado, no por qué.",
        "Los censos y las encuestas solo preguntan a quienes viven en España en ese momento. Faltan las que han muerto o se han ido.",
        "En 2025, el INE empieza a tomar del padrón el lugar de nacimiento de la madre. Ese año puede no ser del todo comparable.",
        "Casi todo trata de mujeres. Las encuestas preguntan a muchos menos hombres.",
      ] },
    ] },
    { id: "fuentes", title: "Fuentes", blocks: [
      "Al pie de cada gráfico está su fuente, y sus datos se pueden descargar en CSV.",
      { table: "files" },
    ] },
  ],
  sources: { head: ["Año de nacimiento", "Fuente", "Tipo"], census: (y) => `Censo de ${y}`, adjusted: (years) => (years.length > 1 ? `Encuestas de ${years.join(" y ")}, ajustadas` : `Encuesta de ${years[0]}, ajustada`), range: (a, b) => `${a}–${b}` },
  adjusted: { caption: "Encuestas sin ajustar y ajustadas, de cada 100 mujeres", born: "Nacidas en", arrow: "pasa a" },
  backtest: { caption: "Nacidas en 1962–1966, según cada fuente, de cada 100 mujeres", source: "Fuente", rows: ["Censo de 2011", "Encuesta, sin ajustar", "Encuesta, ajustada"] },
  checks: {
    caption: "Nuestros cálculos frente a cifras publicadas", head: ["Cálculo, y con qué se compara", "Comparaciones", "Mayor diferencia"],
    years: (n) => `${n} años`, cohorts: (n) => `${n} años de nacimiento`, shares: (n) => `${n} porcentajes`, ages: (v) => `${v} años`, points: (v) => `${v} puntos`, exact: "Ninguna",
    rows: ["Hijos por mujer (INE)", "Edad media de las madres al nacer sus hijos (INE)", "Nacimientos (INE)", "Hijos por mujer a los 45 años (Human Fertility Database)", "Mujeres por edad y número de hijos, encuestas de 2018 y 2025 (INE)"],
  },
  files: {
    names: {
      ine_tables: ["INE, Indicadores Demográficos Básicos, Estadística Continua de Población y Movimiento Natural de la Población", "Hijos por mujer, edad media y población por edad y lugar de nacimiento"],
      mnp_nacimientos: ["INE, Estadística de Nacimientos, microdatos", "Un fichero por año, de 1975 a 2025; aquí, el primero y el último"],
      census_microdata: ["INE, censos de 1991 y 2011, microdatos", "Hijos que han tenido las mujeres, estudios y lugar de nacimiento"],
      ef_microdata: ["INE, Encuestas de Fecundidad de 1999 y 2018, microdatos", "Hijos que han tenido, hijos que querían y motivos"],
      ef2025_microdata: ["INE, Encuesta de Fecundidad de 2025, microdatos", "Hijos que han tenido, hijos que quieren y motivos"],
      eurostat: ["Eurostat, indicadores de fecundidad (demo_find)", "Hijos por mujer en otros países"],
      hfd_full: ["Human Fertility Database", "España antes de 1975, Japón y Corea del Sur, nacimientos por mes y comprobaciones"],
    },
    licences: { INE: "Se puede reutilizar citando la fuente.", Eurostat: "Se puede reutilizar citando la fuente.", CC: "Licencia CC BY 4.0." },
    on: (d) => `Descargado el ${d}.`, files: "Ficheros:", cite: "Cita:",
  },
};

const en: MethodsText = {
  title: "Methodology and sources",
  dek: "Where the data come from, what we calculate with them and what they can’t say.",
  contents: "On this page", back: "Back to the article",
  sections: (n) => [
    { id: "leer", title: "How to read the charts", blocks: [
      { terms: [
        ["Observed", "Data from a register, a census or a survey, not corrected. Drawn with a solid line or a plain colour."],
        ["Modelled", "Data adjusted with a calculation, because without it they would give the wrong picture. Drawn with a dashed line or with stripes."],
        ["No data", "The figure doesn’t exist or hasn’t been published yet. We say so, and never count it as zero."],
        ["Component", "Splits a change into parts that add up to the total. It says how much each one contributes, not why it happens."],
        ["Correlate", "Two things go together. That doesn’t show that one causes the other."],
      ] },
      "No chart shows a cause.",
    ] },
    { id: "hijos-por-mujer", title: "Children per woman", blocks: [
      "The national figure is INE’s official one, from 1975 to {latest_year}. For earlier years we use the Human Fertility Database, which starts in 1922; they are less precise. Figures for other countries come from Eurostat, except Japan and South Korea, which come from the Human Fertility Database.",
      "We calculate the figures by age, birth order and place of birth ourselves: we divide births to mothers living in Spain by the number of women of each age. To check the method, we also work out the national figure this way. It comes out almost the same as INE’s (see “Checks” below).",
      "The replacement level, {replacement}, is the one used for countries with low mortality. It isn’t a calculation for Spain.",
      "The births chart splits the difference between two years into three parts: how many women aged 15 to 49 there are, how old they are and how many children they have at each age. We change the three from one year to the other, one after another and in every possible order, and take the average of what each one contributes.",
    ] },
    { id: "retraso", title: "The figure without the effect of delay", blocks: [
      "We use the Bongaarts–Feeney method. It is applied separately to first children, second children and so on: the year’s figure is divided by 1 minus how fast the average age is rising. If the average age at first birth goes up by 0.1 years in a year, it is divided by 0.9.",
      "The band runs from the lower to the higher of two calculations: one using each year’s rise and another using the average rise over three years. In 1976, 2024 and 2025 there is only one, because data for the years before or after are missing.",
      "It shows how much delay matters in each year’s figure. It doesn’t predict how many children women will end up having.",
    ] },
    { id: "al-final", title: "Children at the end of the childbearing years", blocks: [
      "These are women born in Spain, and we count their biological children. Each birth year has a single source:",
      { table: "sources" },
      "The 2018 and 2025 surveys record fewer children than the birth register, and more women without children than the census. To correct this, we give more weight to women with more children, just enough for the average of each birth year to match the register’s. Women born in 1970–1973 are in both surveys: we put them together, each in proportion to its number of women, and adjust both at once. This is how the figures change, in every 100 women:",
      { table: "adjusted" },
      "To test the method, we also apply it to women born in 1962–1966, who are in both the 2018 survey and the 2011 census:",
      { table: "backtest" },
      `Women without children are within ${n.noneOff} points of the census; without the adjustment, ${n.noneRaw}. Women with three or more come out ${n.threeOff} points too high.`,
      `Each birth year has between ${n.womenFew} and ${n.womenMany} women in the surveys. By chance, the percentage for a single year can be off by about ${n.marginLow} points where there are more women, and by up to ${n.marginHigh} where there are fewer.`,
      "To tell [fewer:fewer] from [none:none] we compare two birth years. We work out how much the average changes because of the percentage of women who have any children, and how much because of those they have after the first. As with births, we take the average over every possible order.",
    ] },
    { id: "sin-hijos", title: "Without children at each age", blocks: [
      "We count the first children in the birth register by the year their mother was born, and divide them by the number of women born in Spain that year. That tells us how many are mothers at each age.",
      `The register records as first some children who aren’t, so it gives too many mothers. The 2011 census lets us measure how many: among women born in 1974–1979 it counts ${n.fewerMothers}% fewer mothers than the register. Up to women born in 1979, each birth year has its own correction. From 1980 we use the 1974–1979 average, because they were still young in 2011.`,
      `We compare it with the 2018 survey for ${n.surveyYears} birth years. At age 35, the average difference is ${n.surveyMean} points, and the largest in a single year is ${n.surveyMax}. With the 2025 survey, for another ${n.survey25Years} birth years, the average difference is ${n.survey25Mean} points, and the largest ${n.survey25Max}.`,
      "The children per woman up to each age shown in “Your year” come from the register and don’t need that correction.",
    ] },
    { id: "estudios", title: "Education", blocks: [
      "These are women born in Spain, at the end of their childbearing years, by the education they had when they were asked. The data come from the censuses up to women born in 1966, and from the adjusted 2018 and 2025 surveys for those born in 1967–1980.",
      "To see how much the total rises because of education, we separate two changes: the one in the share of women at each level and the one within each level.",
      "Higher education goes together with not having children, but that doesn’t show it is the cause.",
    ] },
    { id: "extranjero", title: "Women born abroad", blocks: [
      "The register says where the mother was born from 2007; before that, only her nationality. Only children born while the mother lives in Spain count.",
      "What they add to the national average is the difference between the figure for all women and the figure for women born in Spain.",
      "In the chart by country we group three years, and only countries with at least 1,000 births appear. We use five-year age groups, because there is no population by country for each single year of age.",
      "To see whether the figure is falling because the countries of origin are changing, we separate that change from the one within each country.",
    ] },
    { id: "comunidades", title: "Regions", blocks: [
      "Children per woman and average age are INE’s official figures. We work out the percentage of births to mothers born abroad from the microdata, by where the mother lives.",
    ] },
    { id: "querer", title: "Wanting and having", blocks: [
      "The survey asks how many children women would like, or would have liked, to have. The question is comparable in 1999, 2018 and 2025; in 1985 it was a different one, and we don’t use it.",
      "We compare the children wanted and had by women aged 40 to 49 born in Spain. The number they have is adjusted in all three surveys. The 1999 survey records too few women without children, so we adjust it to the 2011 census, which covers the same birth years. The 2018 and 2025 surveys are adjusted to the register.",
      "The adjustment gives some women more weight than others, so it also changes the average number of children they want a little.",
      "The reasons are the ones women give. The 2025 list changed slightly; each reason counts in the same group as in 2018.",
    ] },
    { id: "comprobaciones", title: "Checks", blocks: [
      "We compare our calculations with figures already published. If a difference goes over the limit we set, the data aren’t published.",
      { table: "checks" },
    ] },
    { id: "limites", title: "Limitations", blocks: [
      { points: [
        "The data say what has changed, not why.",
        "Censuses and surveys only ask people living in Spain at the time. Those who have died or left are missing.",
        "In 2025, INE starts taking the mother’s place of birth from the population register. That year may not be fully comparable.",
        "Nearly everything here is about women. The surveys ask far fewer men.",
      ] },
    ] },
    { id: "fuentes", title: "Sources", blocks: [
      "The source is under each chart, and its data can be downloaded as CSV.",
      { table: "files" },
    ] },
  ],
  sources: { head: ["Birth year", "Source", "Type"], census: (y) => `${y} census`, adjusted: (years) => (years.length > 1 ? `${years.join(" and ")} surveys, adjusted` : `${years[0]} survey, adjusted`), range: (a, b) => `${a}–${b}` },
  adjusted: { caption: "Surveys, not adjusted and adjusted, in every 100 women", born: "Born in", arrow: "becomes" },
  backtest: { caption: "Women born in 1962–1966, by source, in every 100 women", source: "Source", rows: ["2011 census", "Survey, not adjusted", "Survey, adjusted"] },
  checks: {
    caption: "Our calculations against published figures", head: ["Calculation, and what it’s compared with", "Comparisons", "Largest difference"],
    years: (n) => `${n} years`, cohorts: (n) => `${n} birth years`, shares: (n) => `${n} percentages`, ages: (v) => `${v} years`, points: (v) => `${v} points`, exact: "None",
    rows: ["Children per woman (INE)", "Average age of mothers at birth (INE)", "Births (INE)", "Children per woman at age 45 (Human Fertility Database)", "Women by age and number of children, 2018 and 2025 surveys (INE)"],
  },
  files: {
    names: {
      ine_tables: ["INE, Basic Demographic Indicators, Continuous Population Statistics and Vital Statistics", "Children per woman, average age, and population by age and place of birth"],
      mnp_nacimientos: ["INE, Birth Statistics, microdata", "One file per year, from 1975 to 2025; here, the first and the last"],
      census_microdata: ["INE, 1991 and 2011 censuses, microdata", "Children women have had, education and place of birth"],
      ef_microdata: ["INE, 1999 and 2018 Fertility Surveys, microdata", "Children women have had, children they wanted, and reasons"],
      ef2025_microdata: ["INE, 2025 Fertility Survey, microdata", "Children women have had, children they want, and reasons"],
      eurostat: ["Eurostat, fertility indicators (demo_find)", "Children per woman in other countries"],
      hfd_full: ["Human Fertility Database", "Spain before 1975, Japan and South Korea, births by month, and checks"],
    },
    licences: { INE: "Can be reused if the source is cited.", Eurostat: "Can be reused if the source is cited.", CC: "CC BY 4.0 licence." },
    on: (d) => `Downloaded on ${d}.`, files: "Files:", cite: "Citation:",
  },
};

export const METHODS: Record<Lang, MethodsText> = { es, en };
