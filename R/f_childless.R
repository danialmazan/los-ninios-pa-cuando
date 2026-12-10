# F07: still childless at each age, by birth year (METHODOLOGY §5.4).
#
# Sources: the 2018 survey's birth histories (biological children), the 1991
# and 2011 censuses (one age per birth year) and the 2025 survey's tables by
# age group. The 2018 histories are calibrated to the register in the same way
# as completed family sizes (ADR 0002, amended 9 December 2026), birth year by
# birth year, and checked against the 2011 census.

# Biological children from the 2018 child table: woman id and birth month.
ef2018_children <- function(zip) {
  member <- grep("^CSV/.*\\.csv$", utils::unzip(zip, list = TRUE)$Name, value = TRUE)
  d <- data.table::fread(cmd = sprintf("unzip -p %s %s", shQuote(zip), shQuote(member)),
                         sep = "\t", colClasses = "character", encoding = "UTF-8")
  d <- d[trimws(REH) == "3"]
  d[, .(id = IDEN, child_year = as_int(ANONH), child_month = as_int(MESNH))]
}

# Register target for every 2018 birth year: cumulated to age 45 for women
# who had reached it, otherwise to mid-2018 (the mean of the cumulative
# fertility at the end of 2017 and of 2018).
register_target_2018 <- function(cum, years) {
  x <- cum[cohort %in% years]
  data.table::rbindlist(lapply(years, function(y) {
    r <- x[cohort == y]
    if (2018L - y >= 45L) return(data.table::data.table(birth_year = y, ccf = r[age == 45L, cum_spain_born]))
    v <- r[age %in% (2017:2018 - y), cum_spain_born]
    if (length(v) == 2L) data.table::data.table(birth_year = y, ccf = mean(v))
    else if (2017L - y < min(r$age)) data.table::data.table(birth_year = y, ccf = 0)
  }))
}

# 2018 women (Spain-born) with age at first biological birth in months and
# calibrated weights. Birth years where the target is out of the survey's
# range (no mother, or no childless woman) keep their weights.
ef2018_histories <- function(w, kids, target) {
  first <- kids[!is.na(child_year), .(first_ym = min(child_year * 12L + data.table::fifelse(is.na(child_month), 6L, child_month))), by = id]
  d <- merge(w[born_abroad %in% FALSE & !is.na(children)], first, by = "id", all.x = TRUE)
  d[, first_age_m := first_ym - (birth_year * 12L + data.table::fifelse(is.na(birth_month), 6L, birth_month))]
  d[, weight_cal := weight]
  for (y in unique(d$birth_year)) {
    tg <- target[birth_year == y, ccf]
    k <- d[birth_year == y, children]
    if (length(tg) == 1L && tg > min(k) && tg < max(k)) {
      d[birth_year == y, weight_cal := tilt_weights(children, weight, tg)$weights]
    }
  }
  d[]
}

# Share childless at exact ages, by birth year, raw and calibrated. A woman
# counts at age a if she had reached it by the interview.
childless_by_age <- function(h, ages = 20:45) {
  data.table::rbindlist(lapply(ages, function(a) {
    d <- h[age >= a]
    d[, nokid := is.na(first_age_m) | first_age_m >= 12L * a]
    d[, .(age = a, women = .N, survey = weighted.mean(nokid, weight),
          calibrated = weighted.mean(nokid, weight_cal)), by = birth_year]
  }))[order(birth_year, age)]
}

# Census points: share childless by birth year at the census age (Spain-born).
census_childless <- function(cen, census_year) {
  cen[born_abroad %in% FALSE & !is.na(children) & !is.na(birth_year) & age >= 15L,
      .(census = census_year, age = round(stats::median(age)), women = .N,
        childless = weighted.mean(children == 0L, weight)), by = birth_year][order(birth_year)]
}

# Back-test: childless on 1 November 2011 by birth year, from the 2018
# histories (raw and calibrated) against the 2011 census.
histories_backtest <- function(h, cen11_points, years = 1963:1990) {
  ref_ym <- 2011L * 12L + 11L
  d <- h[birth_year %in% years]
  d[, nokid := is.na(first_age_m) | (first_age_m + birth_year * 12L + data.table::fifelse(is.na(birth_month), 6L, birth_month)) >= ref_ym]
  s <- d[, .(women = .N, survey = weighted.mean(nokid, weight), calibrated = weighted.mean(nokid, weight_cal)), by = birth_year]
  merge(s, cen11_points[, .(birth_year, census_age = age, census = childless)], by = "birth_year")[order(birth_year)]
}

# 2025 survey tables: share childless by age group (provisional; INE counts
# her own or her partner's children), with the same table for 2018 computed
# from the microdata on INE's definition, so the two years compare like for like.
childless_2018_2025 <- function(ef25_kids, w18) {
  k25 <- ef25_kids[kids == INE_KIDS[1], .(age_group, year = 2025L, childless = pct / 100)]
  w18 <- w18[!is.na(children_incl_partner)]
  w18[, age_group := survey_age_group(age)]
  k18 <- w18[!is.na(age_group), .(year = 2018L, childless = weighted.mean(children_incl_partner == 0L, weight),
                                 childless_bio = weighted.mean(children == 0L, weight)), by = age_group]
  rbind(k18, k25, fill = TRUE)[order(age_group, year)]
}

# The F07 series: calibrated histories for birth years up to 1973, where the
# unadjusted histories run 5-6 points above the 2011 census, and unadjusted
# (Observed) histories from 1974 on, where they agree with the census within
# about a point. Cells with fewer than 50 women are dropped (§11.1).
F07_CALIBRATED_UNTIL <- 1973L
f07_series <- function(cba, min_n = 50L) {
  # Only birth years whose women had all reached age a by 2018.
  x <- cba[women >= min_n & birth_year + age <= 2017L]
  x[, `:=`(childless = data.table::fifelse(birth_year <= F07_CALIBRATED_UNTIL, calibrated, survey),
           status = data.table::fifelse(birth_year <= F07_CALIBRATED_UNTIL, "modelled", "observed"),
           low_precision = women < 100L)][]
}
