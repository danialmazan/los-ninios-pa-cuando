import { createContext, useContext } from "react";
import type { Order } from "./data";

export type Lang = "es" | "en";
export const LangCtx = createContext<Lang>("es");
export const useLang = () => useContext(LangCtx);
export const useT = () => T[useLang()];

/** Chapters in reading order (docs/OUTLINE.md). `built` ones appear on the page and in the menu. */
export const CHAPTERS = [
  { id: "la-cifra", built: false },
  { id: "mas-tarde", built: true },
  { id: "menos-o-ninguno", built: true },
  { id: "quienes-y-donde", built: false },
  { id: "querer-y-tener", built: false },
  { id: "el-cheque-bebe", built: false },
] as const;
export type ChapterId = (typeof CHAPTERS)[number]["id"];
export const BUILT = CHAPTERS.filter((c) => c.built).map((c) => c.id as ChapterId);

/** Numbers in the texts are {tokens} from the pipeline (src/lib/tokens.ts), never typed by hand. */
const es = {
  title: "¿Y los niños pa’ cuándo?",
  tagline: "[later:Más tarde], [fewer:menos] o [none:ninguno]",
  lede: [
    "Es la pregunta de todas las comidas familiares. En {latest_year} nacieron en España {births_latest} niños (menos de la mitad que en 1976), con {tfr_latest} hijos por mujer.",
    "¿Las mujeres tienen los hijos [later:más tarde], tienen [fewer:menos] o no tienen [none:ninguno]? Las tres cosas, pero sobre todo [fewer:menos]: desde las nacidas en 1940, las familias numerosas casi han desaparecido. Y cada vez más mujeres llegan a los 35 sin hijos.",
  ],
  home: "Daniel Almazán: todos los proyectos", toTop: "¿Y los niños pa’ cuándo?, volver al inicio", menu: "Capítulos", language: "Idioma", theme: "Cambiar entre claro y oscuro",
  chapters: {
    "la-cifra": "La cifra", "mas-tarde": "[later:Más tarde]", "menos-o-ninguno": "[fewer:Menos] o [none:ninguno]",
    "quienes-y-donde": "Quiénes y dónde", "querer-y-tener": "Querer y tener", "el-cheque-bebe": "El cheque-bebé",
  } as Record<ChapterId, string>,
  born: {
    label: "¿En qué año naciste?", hint: "Lo marcaremos en los gráficos.", range: (a: number, b: number) => `Escribe un año entre ${a} y ${b}.`,
    done: (y: number) => `Marcado: mujeres nacidas en ${y}.`,
    pending: (y: number) => `Las nacidas en ${y} llegan con la encuesta de 2025, el 17 de diciembre.`,
    young: (y: number) => `Las nacidas en ${y} aún pueden tener hijos: aquí verás los que han tenido hasta ahora.`,
  },
  seal: { unit: (y: number) => `hijos por mujer, ${y}`, caption: (n: number, a: number, b: number) => `Este sello está hecho con los datos: ${n} trazos, uno por año de ${a} a ${b}, con la edad a la que se tienen los hijos.`,
    hover: "Pasa el cursor por encima para verlos uno a uno.", tap: "Tócalo para verlos uno a uno.", play: "Recorrer los años uno a uno" },
  explains: "Explica", parts: ["Más tarde", "Menos", "Ninguno"],
  kind: { observed: "Observado", modelled: "Modelizado" },
  play: "Reproducir", pause: "Parar", year: "Año", noData: "sin dato", loading: "Cargando los datos…", failed: "No se han podido cargar los datos de este gráfico. Recarga la página para volver a intentarlo.",
  sizes: ["Ninguno", "Uno", "Dos", "Tres o más"], sizesIn: ["sin hijos", "con uno", "con dos", "con tres o más"],
  f05: {
    title: "De cada 100 nacidas en 1940, {three_plus_1940:0} tuvieron tres hijos o más; de las nacidas en 1973, {three_plus_1973:0}",
    dek: "Tener dos hijos se volvió lo normal ({two_1973:0} de cada 100), y las que no tuvieron ninguno pasaron de {childless_1940:0} a {childless_1973:0}.",
    born: "Nacidas en", had: "Hijos que tuvieron", you: (y: number) => `Tu año, ${y}`,
    summary: (y: number, w: string) => `Cien mujeres nacidas en ${y}: ${w}.`,
    census: (y: number) => `Censo de ${y}.`,
    modelled: "Encuesta de 2018 ajustada al registro de nacimientos.",
    why: "¿Por qué hay años modelizados y años sin datos?",
    because: [
      "El último censo que preguntó a las mujeres cuántos hijos habían tenido es el de 2011. Las nacidas desde 1967 aún no habían cumplido 45 años, así que sus datos salen de la encuesta de 2018. Esa encuesta recoge menos hijos que el registro de nacimientos, y la ajustamos para que la media de hijos por mujer coincida. Por eso decimos que son años modelizados.",
      "Las nacidas desde 1974 tampoco habían cumplido 45 en 2018. Sus datos están en la encuesta de 2025, que el INE publica completa el 17 de diciembre.",
    ],
    change: (y: number) => `Cambio de censo en ${y}`, hatched: (a: number, b: number) => `Modelizado, ${a}–${b}`, pending: (a: number, b: number) => `${a}–${b}: sin datos hasta el 17 de diciembre`,
    note: "Mujeres nacidas en España, al final de su etapa fértil.",
    source: "INE, censos de 1991 y 2011, Encuesta de Fecundidad de 2018 y registro de nacimientos.",
    csv: ["año de nacimiento", "ninguno (%)", "uno (%)", "dos (%)", "tres o más (%)", "hijos por mujer", "tipo", "fuente"],
  },
  f03: {
    title: "La edad al primer hijo ha subido de {median_age_first_1980:1} a {median_age_first_latest:1} años desde 1980",
    dek: "Es la edad mediana: la mitad de las madres primerizas es más joven y la otra mitad, mayor. Uno de cada diez bebés tiene ya una madre de 40 años o más; en 1980, eran solo tres de cada cien.",
    orderLabel: "Hijo", orders: { first: "Primero", second: "Segundo", third_plus: "Tercero o más", all: "Todos" } as Record<Order, string>,
    median: { first: "Edad mediana al primer hijo", second: "Edad mediana al segundo hijo", third_plus: "Edad mediana al tercer hijo o más", all: "Edad mediana de la madre" } as Record<Order, string>,
    axis: { first: "Primeros hijos por cada 1.000 mujeres de cada edad", second: "Segundos hijos por cada 1.000 mujeres de cada edad", third_plus: "Terceros hijos o más por cada 1.000 mujeres de cada edad", all: "Nacimientos por cada 1.000 mujeres de cada edad" } as Record<Order, string>,
    ageLabel: "Edad de la madre", old: (a: number) => `${a} años`, per: (v: string) => `${v} por 1.000`,
    under20: "de los bebés tiene una madre menor de 20 años", over40: "de los bebés tiene una madre de 40 años o más",
    note: (a: number, b: number) => `Cada trazo fino es un año, de ${a} a ${b}. El registro anota de más algunos primeros hijos, lo que sube un poco la edad al primero.`,
    source: "INE, microdatos de nacimientos y población por edad.",
    csv: ["año", "edad", "nacimientos por 1.000 mujeres"], table: "edad",
  },
  actions: { group: "Guardar o compartir", share: "Compartir", csv: "CSV", link: "Copiar enlace", table: "Ver tabla", copied: "Enlace copiado", saved: "Imagen descargada", error: "No se ha podido completar. Inténtalo otra vez." },
  source: "Fuente", footer: (y: string) => `Datos del INE, hasta ${y}.`,
};

const en: typeof es = {
  title: es.title,
  tagline: "[later:Later], [fewer:fewer] or [none:none]",
  lede: [
    "It’s the question asked at every family lunch. Spain registered {births_latest} births in {latest_year} (fewer than half as many as in 1976), at {tfr_latest} children per woman.",
    "Are women having children [later:later], having [fewer:fewer], or having [none:none]? All three, but mostly [fewer:fewer]: since the women born in 1940, large families have almost disappeared. And more and more women reach 35 without children.",
  ],
  home: "Daniel Almazán: all projects", toTop: "¿Y los niños pa’ cuándo?, back to the top", menu: "Chapters", language: "Language", theme: "Switch between light and dark",
  chapters: {
    "la-cifra": "The number", "mas-tarde": "[later:Later]", "menos-o-ninguno": "[fewer:Fewer] or [none:none]",
    "quienes-y-donde": "Who and where", "querer-y-tener": "Wanting and having", "el-cheque-bebe": "The baby cheque",
  },
  born: {
    label: "What year were you born?", hint: "We’ll mark it on the charts.", range: (a, b) => `Enter a year between ${a} and ${b}.`,
    done: (y) => `Marked: women born in ${y}.`,
    pending: (y) => `Women born in ${y} arrive with the 2025 survey, on 17 December.`,
    young: (y) => `Women born in ${y} may still have children: here you’ll see how many they have had so far.`,
  },
  seal: { unit: (y) => `children per woman, ${y}`, caption: (n, a, b) => `This seal is drawn from the data: ${n} strokes, one per year from ${a} to ${b}, showing the ages at which women have children.`,
    hover: "Hover over it to see them one by one.", tap: "Tap it to see them one by one.", play: "Go through the years one by one" },
  explains: "Explains", parts: ["Later", "Fewer", "None"],
  kind: { observed: "Observed", modelled: "Modelled" },
  play: "Play", pause: "Stop", year: "Year", noData: "no data", loading: "Loading the data…", failed: "This chart’s data couldn’t be loaded. Reload the page to try again.",
  sizes: ["None", "One", "Two", "Three or more"], sizesIn: ["with none", "with one", "with two", "with three or more"],
  f05: {
    title: "Of every 100 women born in 1940, {three_plus_1940:0} had three or more children; of those born in 1973, {three_plus_1973:0}",
    dek: "Two children became the norm ({two_1973:0} in 100), and the share with none rose from {childless_1940:0} to {childless_1973:0}.",
    born: "Born in", had: "Children they had", you: (y) => `Your year, ${y}`,
    summary: (y, w) => `A hundred women born in ${y}: ${w}.`,
    census: (y) => `${y} Census.`,
    modelled: "2018 survey adjusted to the birth register.",
    why: "Why are some years modelled and others missing?",
    because: [
      "The last census to ask women how many children they had had was in 2011. Women born from 1967 on hadn’t turned 45 yet, so their data come from the 2018 survey. That survey counts fewer children than the birth register, so we adjust it until the average number of children per woman matches. That’s why we call those years modelled.",
      "Women born from 1974 on hadn’t turned 45 by 2018 either. Their data are in the 2025 survey, which INE publishes in full on 17 December.",
    ],
    change: (y) => `Change of census in ${y}`, hatched: (a, b) => `Modelled, ${a}–${b}`, pending: (a, b) => `${a}–${b}: no data until 17 December`,
    note: "Women born in Spain, at the end of their childbearing years.",
    source: "INE, 1991 and 2011 censuses, 2018 Fertility Survey and birth register.",
    csv: ["birth year", "none (%)", "one (%)", "two (%)", "three or more (%)", "children per woman", "kind", "source"],
  },
  f03: {
    title: "The age at first birth has risen from {median_age_first_1980:1} to {median_age_first_latest:1} since 1980",
    dek: "This is the median: half of first-time mothers are younger, half older. One baby in ten now has a mother aged 40 or over; in 1980 it was just three in a hundred.",
    orderLabel: "Child", orders: { first: "First", second: "Second", third_plus: "Third or later", all: "All" },
    median: { first: "Median age at first birth", second: "Median age at second birth", third_plus: "Median age at third birth or later", all: "Mothers’ median age" },
    axis: { first: "First births per 1,000 women of each age", second: "Second births per 1,000 women of each age", third_plus: "Third or later births per 1,000 women of each age", all: "Births per 1,000 women of each age" },
    ageLabel: "Mother’s age", old: (a) => `Age ${a}`, per: (v) => `${v} per 1,000`,
    under20: "of babies have a mother under 20", over40: "of babies have a mother aged 40 or over",
    note: (a, b) => `Each fine line is one year, ${a} to ${b}. The register counts some later births as first ones, which nudges the age at first birth up.`,
    source: "INE, birth microdata and population by age.",
    csv: ["year", "age", "births per 1,000 women"], table: "age",
  },
  actions: { group: "Save or share", share: "Share", csv: "CSV", link: "Copy link", table: "See table", copied: "Link copied", saved: "Image downloaded", error: "That didn’t work. Please try again." },
  source: "Source", footer: (y) => `Data from INE, up to ${y}.`,
};

export const T: Record<Lang, typeof es> = { es, en };
