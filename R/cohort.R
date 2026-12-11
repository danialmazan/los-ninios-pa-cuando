# Register completed fertility by birth year (cohort), for all women and for
# Spain-born women. Births are assigned to the mother's birth year, which the
# register records in every year since 1975. Exposure is the mean of the
# 1 January stocks of that birth year in t and t+1 (period-cohort
# parallelograms, as HFD's "VH" tables). The sum over years up to c + 45 is
# cohort fertility by exact age 45. Birth order plays no part, so the
# over-reported first births do not affect it.

births_by_cohort <- function(mnp) {
  d <- mnp[res_abroad == FALSE & !is.na(mb_year)]
  if (!"born_abroad" %in% names(d)) d[, born_abroad := NA]
  if (!"foreign" %in% names(d)) d[, foreign := NA]
  d[, .(births = .N,
        bp_known = sum(!is.na(born_abroad)), spain_born = sum(born_abroad %in% FALSE),
        nat_known = sum(!is.na(foreign)), spanish = sum(foreign %in% FALSE),
        # First births, for childlessness by age only (ADR 0002, amended 11 December 2026).
        order_known = sum(!is.na(order)), first = sum(order %in% 1L),
        first_spain_born = sum(order %in% 1L & born_abroad %in% FALSE), first_spanish = sum(order %in% 1L & foreign %in% FALSE)),
    by = .(year, cohort = mb_year)]
}

# Women of each birth year exposed during year t, from 1 January stocks by
# single age (year, age, pop): women aged x on 1 January t were born in t-x-1.
cohort_exposure <- function(jan) {
  j <- jan[age < 100L, .(year, cohort = year - age - 1L, pop)]
  nxt <- data.table::copy(j)[, year := year - 1L]
  out <- merge(j, nxt, by = c("year", "cohort"), suffixes = c("", "_next"))
  out[, .(year, cohort, pop = (pop + pop_next) / 2)]
}

# Spanish-national women by single age on 1 January (ECP table 56938, 2002+).
ecp_women_spanish <- function(path) {
  cmd <- sprintf("awk -F';' 'NR==1 || ($1==\"Mujeres\" && $3==\"Española\" && $4==\"Total\" && $5 ~ /^1 de enero/)' %s",
                 shQuote(path))
  d <- data.table::fread(cmd = cmd, sep = ";", colClasses = "character", encoding = "UTF-8")
  data.table::setnames(d, sub("^﻿", "", names(d)))
  d <- d[`Edad simple` != "Todas las edades"]
  d[, .(year = as.integer(sub(".* de ([0-9]{4})$", "\\1", Periodo)),
        age = ine_age(`Edad simple`), pop = parse_ine_number(Total))][order(year, age)]
}

# Year-by-birth-year rates for all women and for Spain-born women.
# Spain-born women are identified by the best variable each year has:
#   2007+      mother's country of birth (births) and ECP country of birth (women);
#   2002-2006  Spanish nationality, births and women (birthplace not recorded);
#   up to 2001 all women (foreign nationals were under 3% of residents).
# Unknown birthplace or nationality is spread pro rata within year and birth year.
cohort_rates <- function(bc, jan_all, jan_spain_born, jan_spanish,
                         from_birthplace = 2007L, from_nationality = 2002L) {
  e_all <- cohort_exposure(jan_all)
  e_sb <- cohort_exposure(jan_spain_born)
  e_sn <- cohort_exposure(jan_spanish)
  d <- merge(bc, e_all, by = c("year", "cohort"))
  d <- merge(d, e_sb[, .(year, cohort, pop_sb = pop)], by = c("year", "cohort"), all.x = TRUE)
  d <- merge(d, e_sn[, .(year, cohort, pop_sn = pop)], by = c("year", "cohort"), all.x = TRUE)
  d[, age := year - cohort]
  d[, rate_all := births / pop]
  d[, proxy := data.table::fcase(year >= from_birthplace, "birthplace",
                                 year >= from_nationality, "nationality",
                                 default = "all women")]
  d[, rate_spain_born := data.table::fcase(
    proxy == "birthplace", births * spain_born / pmax(bp_known, 1) / pop_sb,
    proxy == "nationality", births * spanish / pmax(nat_known, 1) / pop_sn,
    default = rate_all)]
  d[age >= 10L & age <= 55L, .(year, cohort, age, births, pop, rate_all, rate_spain_born, proxy)][order(cohort, age)]
}

# Cumulative fertility by birth year and age reached in the year. Only birth
# years observed from age 15 (born 1960 on) are complete.
cohort_cumulative <- function(rates, first_cohort = 1960L) {
  r <- rates[cohort >= first_cohort]
  r[, .(age, year, cum_all = cumsum(rate_all), cum_spain_born = cumsum(rate_spain_born), proxy),
    by = cohort][]
}

# Completed fertility by birth year (age 45), with HFD's figure for comparison.
register_ccf <- function(cum, hfd_zip, age_at = 45L) {
  x <- cum[age == age_at, .(birth_year = cohort, ccf_all = cum_all, ccf_spain_born = cum_spain_born)]
  h <- read_hfd(hfd_zip, "ccfrVH.txt")[Code == "ESP" & Age == age_at,
                                         .(birth_year = Cohort, ccf_hfd = suppressWarnings(as.numeric(CCFR)))]
  x <- merge(x, h, by = "birth_year", all = TRUE)
  x[, diff_hfd := ccf_all - ccf_hfd][order(birth_year)]
}

# Gate: our all-women cohort fertility at 45 against HFD's, where both exist.
validate_cohort <- function(ccf, tol = 0.02) {
  d <- ccf[!is.na(ccf_all) & !is.na(ccf_hfd)]
  check_rows(d[, .(year = birth_year, ccf_all, ccf_hfd)],
             "Cohort fertility at 45", "ccf_all", "ccf_hfd", "HFD ccfrVH", tol)
}
