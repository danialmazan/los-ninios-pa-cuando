# Birth register microdata (INE, Movimiento Natural de la Población, nacimientos).
# Four fixed-width layouts: 1975-79 (50 bytes), 1980-95 (68), 1996-2006 (85),
# 2007+ (202). Positions come from INE's record designs, kept in
# data-raw/mnp/layout_*.

mnp_period <- function(year) {
  if (year <= 1979) "p7579" else if (year <= 1995) "p8095" else if (year <= 2006) "p9606" else "p07"
}

# Only the fields the harmonised table needs. start = first byte (1-based).
MNP_FIELDS <- list(
  p7579 = c(
    month = "6,2", year2 = "8,2", legit = "11,1", multi = "14,1",
    mb_month = "17,2", mb_year = "19,2", n_live = "28,2", res_prov = "37,2",
    age = "45,2", fage = "47,2"
  ),
  p8095 = c(
    weeks = "8,2", month = "10,2", year2 = "12,2", multi = "14,1",
    mb_month = "17,2", mb_year = "19,2", res_prov = "26,2", n_live = "28,2",
    married = "34,1", alive = "46,1", age = "59,2", fage = "67,2"
  ),
  p9606 = c(
    month = "6,2", year4 = "8,4", weeks = "12,2", multi = "16,1",
    mb_month = "19,2", mb_year = "21,4", res_prov = "30,2", n_live = "32,2",
    married = "40,1", age = "58,2", fage = "67,2", alive = "70,1",
    nat_code = "80,3"
  ),
  p07 = c(
    month = "6,2", year4 = "8,4", multi = "19,1", weeks = "23,2",
    mb_month = "25,2", mb_year = "27,4", nat_es = "31,1", nat_fx = "32,1",
    nat_code = "33,3", birth_prov = "37,2", cob_code = "42,3",
    res_prov = "45,2", res_abroad = "50,3", edu = "53,2", ecivm = "57,1",
    phecho = "65,1", n_prev = "75,2", fb_prov = "108,2", fcob_code = "113,3",
    fedu = "125,2", cob_size = "135,1", age = "144,2", fage = "160,2",
    alive = "173,1", clasif = "180,1", order = "181,2", n_total = "183,2",
    act = "186,1", fact = "187,1"
  )
)

mnp_data_member <- function(zip) {
  l <- utils::unzip(zip, list = TRUE)
  l <- l[l$Length > 1e6 & !grepl("(^|/)(SAS|SPSS|STATA|R|CSV)/|\\.parquet$", l$Name), ]
  if (nrow(l) != 1) stop("expected one data file in ", zip, ", found ", nrow(l))
  l$Name
}

# Raw fields as a character data.table, one row per record.
mnp_read_raw <- function(zip, year) {
  con <- unz(zip, mnp_data_member(zip))
  on.exit(close(con))
  lines <- readLines(con, encoding = "bytes", warn = FALSE)
  lines <- lines[nzchar(trimws(lines, "right"))]
  spec <- MNP_FIELDS[[mnp_period(year)]]
  pos <- do.call(rbind, lapply(strsplit(spec, ","), as.integer))
  out <- lapply(seq_len(nrow(pos)), function(i) {
    trimws(substring(lines, pos[i, 1], pos[i, 1] + pos[i, 2] - 1))
  })
  names(out) <- names(spec)
  data.table::setDT(out)[]
}

as_int <- function(x) suppressWarnings(as.integer(x))

# One harmonised table per year. All columns are integers or logicals; NA
# means not recorded (never zero). Codes follow INE: provinces 01-52.
mnp_harmonise <- function(raw, year) {
  p <- mnp_period(year)
  d <- raw
  yr <- if (p %in% c("p7579", "p8095")) 1900L + as_int(d$year2) else as_int(d$year4)
  if (any(yr != year, na.rm = TRUE) || anyNA(yr)) stop("year field does not match ", year)
  mb_year <- as_int(d$mb_year)
  if (p %in% c("p7579", "p8095")) mb_year <- 1900L + mb_year
  out <- data.table::data.table(
    year = as.integer(year),
    month = as_int(d$month),
    age = as_int(d$age),
    mb_year = mb_year,
    mb_month = as_int(d$mb_month),
    multi = as_int(d$multi),
    fage = as_int(d$fage)
  )
  out[fage == 0L | fage == 99L, fage := NA_integer_]
  # Live-birth order. Before 2007 the count of live-born children includes this
  # delivery (no zeros appear); from 2007 INE supplies the order itself.
  out[, order := if (p == "p07") as_int(d$order) else as_int(d$n_live)]
  out[order == 0L, order := NA_integer_]
  out[, married := switch(p,
    p7579 = d$legit == "1",
    p8095 = , p9606 = data.table::fcase(d$married == "1", TRUE, d$married == "2", FALSE),
    p07 = data.table::fcase(d$ecivm == "1", TRUE, d$ecivm %in% c("2", "3", "4"), FALSE)
  )]
  prov <- as_int(d$res_prov)
  out[, res_prov := data.table::fifelse(prov %in% 1:52, prov, NA_integer_)]
  out[, weeks := if (p == "p7579") NA_integer_ else as_int(d$weeks)]
  out[weeks == 0L | weeks == 99L, weeks := NA_integer_]
  if (p == "p9606") {
    out[, foreign := data.table::fcase(d$nat_code == "108", FALSE, nzchar(d$nat_code), TRUE)]
  } else if (p == "p07") {
    out[, foreign := data.table::fcase(d$nat_es == "1", FALSE, d$nat_fx == "1", TRUE)]
  } else {
    out[, foreign := NA]
  }
  if (p == "p07") {
    # Country of birth. 2007-11: Spain-born mothers have a province of birth
    # and no country; 2012+: Spain is country 108. A blank country with size
    # code 2 is "rest of countries" (born abroad, country withheld).
    out[, born_abroad := data.table::fcase(
      d$cob_code == "108", FALSE,
      nzchar(d$cob_code), TRUE,
      d$cob_size == "2", TRUE,
      nzchar(d$birth_prov), FALSE
    )]
    out[, cob := data.table::fifelse(out$born_abroad %in% TRUE & nzchar(d$cob_code), as_int(d$cob_code), NA_integer_)]
    out[, partner := data.table::fcase(
      d$ecivm == "1", "married",
      d$phecho == "1", "cohabiting",
      d$phecho == "2", "not_cohabiting"
    )]
    out[, father_abroad := data.table::fcase(
      d$fcob_code == "108", FALSE, nzchar(d$fcob_code), TRUE, nzchar(d$fb_prov), FALSE
    )]
    edu <- as_int(d$edu)
    fedu <- as_int(d$fedu)
    ok <- year >= 2016L
    out[, edu := if (ok) data.table::fifelse(edu %in% 1:12, edu, NA_integer_) else NA_integer_]
    out[, fedu := if (ok) data.table::fifelse(fedu %in% 1:12, fedu, NA_integer_) else NA_integer_]
  } else {
    out[, `:=`(born_abroad = NA, cob = NA_integer_,
               partner = NA_character_, father_abroad = NA, edu = NA_integer_, fedu = NA_integer_)]
  }
  # Mothers resident abroad have no Spanish province of residence (codes 53
  # and 66 before 2007; a foreign country of residence from 2007).
  out[, res_abroad := !(prov %in% 1:52)]
  out[]
}

mnp_year <- function(zip, year) mnp_harmonise(mnp_read_raw(zip, year), year)

# Mother's age folded as INE does for rates: <=15 -> 15, >=49 -> 49.
fold_age <- function(age) pmin(pmax(age, 15L), 49L)
