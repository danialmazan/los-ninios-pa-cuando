# Encuesta de Fecundidad microdata (women), harmonised to one row per woman.
# Columns: survey, weight, age, birth_year, born_abroad, foreign, edu3
# (low / medium / high, ISCED 0-2 / 3-4 / 5+), children (live births),
# desired (Desired number), partner (Partnership status) and the
# edition-specific extras. NA always means not asked or not answered.

EDU3 <- c("low", "medium", "high")

# 2018 ---------------------------------------------------------------------

ef2018_women <- function(zip) {
  member <- grep("^CSV/.*\\.csv$", utils::unzip(zip, list = TRUE)$Name, value = TRUE)
  d <- data.table::fread(cmd = sprintf("unzip -p %s %s", shQuote(zip), shQuote(member)),
                         sep = "\t", colClasses = "character", encoding = "UTF-8")
  num <- function(x) as_int(x)
  tipo <- num(d$TIPOUNION)
  edu <- num(d$ESTUDIOSA)
  out <- data.table::data.table(
    survey = 2018L,
    id = d$IDEN,
    weight = as.numeric(sub(",", ".", d$FACTOR, fixed = TRUE)),
    age = num(d$EDAD),
    birth_year = num(d$ANON),
    birth_month = num(d$MESN),
    born_abroad = data.table::fcase(d$NACIM == "1", FALSE, d$NACIM == "2", TRUE),
    foreign = data.table::fcase(d$NAC %in% c("1", "3"), FALSE, d$NAC == "2", TRUE),
    edu3 = factor(data.table::fcase(edu %in% 1:3, "low", edu %in% 4:5, "medium", edu %in% 6:9, "high"), EDU3),
    children = num(d$NHIJOBIO),
    # INE's published tables count her own or her partner's children.
    children_incl_partner = num(d$NHIJOS),
    # Derived by INE for all women: wished-for total for mothers, wished-for
    # number for the childless (0 when she did not want children).
    desired = num(d$NDESEOHIJO),
    # PARNOCONVI is blank when she lives with her partner; the union type is
    # also filled for partners who live apart.
    partner = data.table::fcase(
      d$PARNOCONVI == "1", "apart", d$PARNOCONVI == "6", "none",
      tipo == 1L, "married", tipo %in% 2:3, "cohabiting"
    ),
    intend_3y = data.table::fcase(d$INTENHIJOS == "1", TRUE, d$INTENHIJOS == "6", FALSE),
    intend_later = data.table::fcase(d$INTENHIJOSDESP == "1", TRUE, d$INTENHIJOSDESP == "6", FALSE),
    # Additional children intended; asked only to women who intend to have
    # one in the next three years. Values above 9 are treated as errors.
    n_intended = data.table::fifelse(num(d$NINTENHIJOS) <= 9L, num(d$NINTENHIJOS), NA_integer_),
    reason_gap = num(d$M_NOCOINNHIJOS1),
    reason_none = num(d$M_NOHIJOS1),
    reason_no_intent = num(d$M_NOINTENHIJOS1)
  )
  out[]
}

# 2025 ---------------------------------------------------------------------

# Same variable names as 2018, but other codes for intentions (1-2 yes, 3-4
# no) and for the reasons (REASONS_GAP_2025), and the interview date, which
# 2018 did not give. Interviews ran from September 2025 to March 2026.
ef2025_women <- function(zip) {
  d <- data.table::fread(cmd = sprintf("unzip -p %s CSV/EFindivM_2025.tab", shQuote(zip)),
                         sep = "\t", colClasses = "character", encoding = "UTF-8")
  num <- function(x) as_int(x)
  tipo <- num(d$TIPOUNION)
  edu <- num(d$ESTUDIOSA)
  yes_no <- function(x) data.table::fcase(num(x) %in% 1:2, TRUE, num(x) %in% 3:4, FALSE)
  out <- data.table::data.table(
    survey = 2025L,
    id = d$IDEN,
    weight = as.numeric(d$FACTOR),
    age = num(d$EDAD),
    birth_year = num(d$ANON),
    birth_month = num(d$MESN),
    interview_ym = num(d$ANOENT) * 12L + num(d$MESENT),
    born_abroad = data.table::fcase(d$NACIM == "1", FALSE, d$NACIM == "2", TRUE),
    foreign = data.table::fcase(d$NAC %in% c("1", "3"), FALSE, d$NAC == "2", TRUE),
    edu3 = factor(data.table::fcase(edu %in% 1:3, "low", edu %in% 4:5, "medium", edu %in% 6:9, "high"), EDU3),
    children = num(d$NHIJOBIO),
    children_incl_partner = num(d$NHIJOS),
    desired = num(d$NDESEOHIJO),
    partner = data.table::fcase(
      d$PARNOCONVI == "1", "apart", d$PARNOCONVI == "6", "none",
      tipo == 1L, "married", tipo %in% 2:3, "cohabiting"
    ),
    intend_3y = yes_no(d$INTENHIJOS),
    intend_later = yes_no(d$INTENHIJOSDESP),
    n_intended = data.table::fifelse(num(d$NINTENHIJOS) <= 9L, num(d$NINTENHIJOS), NA_integer_),
    reason_gap = num(d$M_NOCOINNHIJOS1),
    reason_none = num(d$M_NOHIJOS1),
    reason_no_intent = num(d$M_NOINTENHIJOS1)
  )
  stopifnot(!anyNA(out$weight), !anyNA(out$birth_year), !anyNA(out$children))
  out[]
}

# 1999 ---------------------------------------------------------------------

# Fixed width, women 15-49 (record length 985).
ef1999_women <- function(zip) {
  lines <- system(sprintf("unzip -p %s ffecuano.txt", shQuote(zip)), intern = TRUE)
  d <- fw_fields(lines, list(
    birth = c(17, 6), age = c(25, 3), marital = c(29, 1), birth_prov = c(48, 2),
    birth_country = c(50, 3), nat = c(53, 1), edu = c(61, 2), situation = c(185, 1),
    want = c(893, 1), n_want = c(894, 2), same = c(896, 1), n_want2 = c(897, 2),
    future = c(918, 1), n_future = c(919, 2), weight = c(926, 11), live = c(939, 2)
  ))
  edu <- as_int(d$edu)
  sit <- as_int(d$situation)
  live <- as_int(d$live)
  same <- d$same == "1"
  out <- data.table::data.table(
    survey = 1999L,
    weight = as.numeric(d$weight) / 1e6,
    age = as_int(d$age),
    birth_year = as_int(substr(d$birth, 1, 4)),
    born_abroad = data.table::fcase(nzchar(d$birth_prov), FALSE, nzchar(d$birth_country), TRUE),
    foreign = data.table::fcase(d$nat == "1", FALSE, d$nat == "6", TRUE),
    # CODESTUF: 01-05 up to lower secondary; 06-12 upper secondary and
    # vocational level 2; 13 and 15-35 tertiary; 37-40 non-formal courses (NA).
    edu3 = factor(data.table::fcase(edu %in% 1:5, "low", edu %in% 6:12, "medium",
                                    edu %in% c(13L, 15:35), "high"), EDU3),
    children = live,
    # Childless women: DESEOHIJ (1 yes, 2 no) then NUMDESEO; those who did
    # not want children count as 0. Mothers: COINCIDE (1 yes, 2 no) and, if
    # the number differs, NUMDESE2.
    desired = data.table::fcase(
      d$want == "2", 0L,
      nzchar(d$n_want2), as_int(d$n_want2),
      nzchar(d$n_want), as_int(d$n_want),
      same %in% TRUE, live
    ),
    partner = data.table::fcase(sit == 1L, "married", sit == 2L, "cohabiting", sit == 3L, "apart",
                                sit %in% 4:5, "none"),
    intend_future = data.table::fcase(d$future == "1", TRUE, d$future %in% c("2", "6"), FALSE),
    n_future = as_int(d$n_future)
  )
  out[]
}

# 1985 ---------------------------------------------------------------------

# Fixed width, women 18-49 (record length 926). The desired number here is a
# hypothetical ("if you could choose now"), shown apart from 1999-2025.
ef1985_women <- function(zip) {
  lines <- system(sprintf("unzip -p %s FECUND85.TXT", shQuote(zip)), intern = TRUE)
  d <- fw_fields(lines, list(
    birth_year = c(29, 2), edu = c(33, 1), marital = c(41, 1), live = c(222, 2),
    choose_now = c(574, 2), weight = c(905, 12)
  ))
  edu <- as_int(d$edu)
  by <- 1900L + as_int(d$birth_year)
  out <- data.table::data.table(
    survey = 1985L,
    weight = as.numeric(d$weight) / 1e7,
    age = 1985L - by,  # approximate: fieldwork in 1985, birth month not used
    birth_year = by,
    born_abroad = NA,
    foreign = NA,
    edu3 = factor(data.table::fcase(edu %in% 1:4, "low", edu %in% 5:6, "medium", edu == 7L, "high"), EDU3),
    children = as_int(d$live),
    desired_now = as_int(d$choose_now),
    married = data.table::fcase(d$marital == "2", TRUE, d$marital %in% c("1", "3", "4", "5"), FALSE)
  )
  out[]
}

# Published survey tables ---------------------------------------------------

INE_AGE_GROUPS <- c("Menos de 25 años", "De 25 a 29 años", "De 30 a 34 años", "De 35 a 39 años",
                    "De 40 a 44 años", "De 45 a 49 años", "50 y más años")
INE_KIDS <- c("Sin hijos", "1 hijo", "2 hijos", "3 y más hijos")

survey_age_group <- function(age) {
  INE_AGE_GROUPS[findInterval(age, c(-Inf, 25, 30, 35, 40, 45, 50))]
}

# Share of women by number of children (0, 1, 2, 3+) and age group, in %.
kids_distribution <- function(w, var = "children") {
  x <- w[!is.na(get(var)), .(age_group = survey_age_group(age), kids = INE_KIDS[pmin(get(var), 3L) + 1L], weight)]
  x <- x[, .(w = sum(weight)), by = .(age_group, kids)]
  x[, pct := 100 * w / sum(w), by = age_group][, w := NULL][]
}

# INE table 30239 (2018, % of women by children, marital status and age).
ine_ef2018_kids <- function(path) {
  d <- read_ine_csv(path)
  d[`Estado Civil` == "Total" & Edad %in% INE_AGE_GROUPS & `Número de hijos` %in% INE_KIDS,
    .(age_group = Edad, kids = `Número de hijos`, pct_ine = Total)]
}

validate_ef2018 <- function(w18, ine_tab) {
  x <- merge(kids_distribution(w18, "children_incl_partner"), ine_tab, by = c("age_group", "kids"))
  x[, .(year = 2018L, measure = paste0("survey 2018, % women ", age_group, ", ", kids), ours = pct,
        reference = pct_ine, source = "INE 30239", diff = pct - pct_ine, tolerance = 0.5,
        pass = abs(pct - pct_ine) <= 0.5)]
}

# The 2025 microdata against the final tables INE published with them (annex,
# sheet 1: % of women by children and age, her own or her partner's children).
ine_ef2025_kids <- function(path) {
  x <- suppressMessages(as.matrix(readxl::read_excel(path, "Hoja 1", col_names = FALSE, col_types = "text")))
  x <- t(apply(x[grepl("años$", x[, 1]), ], 1, function(r) r[!is.na(r)]))
  stopifnot(nrow(x) == 6L, ncol(x) == 9L) # age, then 2018 and 2025 for each number of children
  data.table::data.table(age_group = rep(x[, 1], 4L), kids = rep(INE_KIDS, each = 6L),
                         pct_ine = as.numeric(x[, c(3, 5, 7, 9)]))
}

validate_ef2025 <- function(w25, ine_tab) {
  w <- data.table::copy(w25)[, g := survey_age_group(age)][age >= 45L, g := "De 45 y más años"]
  x <- w[, .(w = sum(weight)), by = .(age_group = g, kids = INE_KIDS[pmin(children_incl_partner, 3L) + 1L])]
  x[, pct := 100 * w / sum(w), by = age_group]
  x <- merge(x, ine_tab, by = c("age_group", "kids"))
  stopifnot(nrow(x) == 24L)
  x[, .(year = 2025L, measure = paste0("survey 2025, % women ", age_group, ", ", kids), ours = pct,
        reference = pct_ine, source = "INE EF2025 annex, sheet 1", diff = pct - pct_ine, tolerance = 0.05,
        pass = abs(pct - pct_ine) <= 0.05)]
}

# Completed fertility and childlessness at 45+ by birth year, from every
# source, next to the register's cohort fertility at 45 (HFD). This is the
# evidence for which sources can carry None and Fewer levels.
cohort_source_check <- function(sources, hfd_zip) {
  x <- data.table::rbindlist(lapply(names(sources), function(s) {
    w <- sources[[s]]
    w[!is.na(children) & age >= 45 & !is.na(birth_year),
      .(source = s, women = .N, ccf = weighted.mean(children, weight),
        childless = 100 * weighted.mean(children == 0L, weight)), by = birth_year]
  }))
  h <- read_hfd(hfd_zip, "ccfrVH.txt")[Code == "ESP" & Age == 45L, .(birth_year = Cohort, ccf_register = suppressWarnings(as.numeric(CCFR)))]
  x <- merge(x, h, by = "birth_year", all.x = TRUE)
  x[, ccf_diff := ccf - ccf_register][order(source, birth_year)]
}
