# Census microdata: women's children ever born (None and Fewer levels,
# ADR 0002). Positions from INE's record designs; see
# docs/research/census_layouts.md.

# Extract fixed-width fields from lines already cut down by the shell.
fw_fields <- function(lines, spec) {
  out <- lapply(spec, function(p) trimws(substring(lines, p[1], p[1] + p[2] - 1)))
  data.table::setDT(out)[]
}

# 1991, 2% sample. Women only.
census1991_women <- function(zip) {
  member <- utils::unzip(zip, list = TRUE)$Name[1]
  cmd <- sprintf("unzip -p %s %s | awk 'substr($0,8,1)==\"6\"'", shQuote(zip), shQuote(member))
  lines <- system(cmd, intern = TRUE)
  d <- fw_fields(lines, list(
    birth_code = c(11, 3), birthplace = c(21, 1), edu = c(55, 2),
    children = c(57, 1), age = c(71, 3), weight = c(93, 7)
  ))
  code <- as_int(d$birth_code)
  out <- data.table::data.table(
    census = 1991L,
    birth_year = data.table::fifelse(code %in% 1:100, 1992L - code, NA_integer_),
    age = as_int(d$age),
    born_abroad = data.table::fcase(d$birthplace == "6", TRUE, nzchar(d$birthplace), FALSE),
    edu_raw = as_int(d$edu),
    edu3 = census_edu3(as_int(d$edu), 1991L),
    # Blank = no children; 0 = collective household, not asked; 9 = 8 or more.
    children = data.table::fcase(d$children == "", 0L, d$children == "0", NA_integer_,
                                 d$children == "9", 8L, default = as_int(d$children)),
    weight = as.numeric(d$weight) / 1e4
  )
  out[]
}

# 2011 census sample. Women only.
census2011_women <- function(zip) {
  member <- utils::unzip(zip, list = TRUE)$Name[1]
  cmd <- sprintf("unzip -p %s %s | awk 'substr($0,43,1)==\"6\"' | cut -c20-51,111-122",
                 shQuote(zip), shQuote(member))
  lines <- system(cmd, intern = TRUE)
  # After cut: 1-14 FACTOR, 15-16 MNAC, 17-20 ANAC, 21-23 EDAD, 24 SEXO,
  # 25-27 NACI, 28-30 CPAISN, 31-32 CPRON, 33 ECIVIL, 34 ESCOLAR,
  # 35-36 ESREAL, 37 TESTUD, 38-41 TAREA1-4, 42 HIJOS, 43-44 NHIJOS.
  d <- fw_fields(lines, list(
    weight = c(1, 14), birth_year = c(17, 4), age = c(21, 3), cob = c(28, 3),
    birth_prov = c(31, 2), marital = c(33, 1), edu = c(35, 2), has_children = c(42, 1),
    n_children = c(43, 2)
  ))
  out <- data.table::data.table(
    census = 2011L,
    birth_year = as_int(d$birth_year),
    age = as_int(d$age),
    born_abroad = data.table::fcase(nzchar(d$birth_prov), FALSE, nzchar(d$cob) & d$cob != "108", TRUE,
                                    d$cob == "108", FALSE),
    edu_raw = as_int(d$edu),
    edu3 = census_edu3(as_int(d$edu), 2011L),
    marital = as_int(d$marital),
    children = data.table::fcase(d$has_children == "2", 0L, d$has_children == "1", as_int(d$n_children)),
    weight = as.numeric(d$weight)
  )
  out[]
}

# Education completed, in three levels (ISCED 0-2, 3-4, 5-8), as in the
# surveys. Higher vocational training (FP II / FP grado superior) is tertiary.
# 1991 ESREAL: 1-4 low; 5 FP I, 7 BUP, 8 other intermediate = medium;
#   6 FP II, 9-15 university and other higher = high.
# 2011 ESREAL: 1-4 low; 5 Bachiller, 6 FP grado medio = medium; 7-12 high.
census_edu3 <- function(code, census) {
  lv <- if (census == 1991L) {
    data.table::fcase(code %in% 1:4, "low", code %in% c(5L, 7L, 8L), "medium", code %in% c(6L, 9:15), "high")
  } else {
    data.table::fcase(code %in% 1:4, "low", code %in% 5:6, "medium", code %in% 7:12, "high")
  }
  factor(lv, EDU3)
}
