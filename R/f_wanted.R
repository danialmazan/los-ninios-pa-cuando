# F10: wanted vs had (METHODOLOGY §7).
#
# Desired number of children (1999, 2018, 2025 as one series; 1985 as a
# separate marker), the Gap at 40+ (desired minus children born), the outlook
# under 40 (desired minus children so far plus children intended) and the
# reasons women give. Children counts in the 1999 and 2018 surveys are
# calibrated to the register for Spain-born women (ADR 0002, amended), because
# the 1999 survey overstates and the 2018 survey understates them.

AGE_18_49 <- 18:49

# Mean desired number and its distribution, women 18-49.
desired_summary <- function(desired, w) {
  ok <- !is.na(desired)
  d <- desired[ok]; w <- w[ok]
  data.table::data.table(women = length(d), mean_desired = sum(w * d) / sum(w),
                         none = sum(w * (d == 0L)) / sum(w), one = sum(w * (d == 1L)) / sum(w),
                         two = sum(w * (d == 2L)) / sum(w), three_plus = sum(w * (d >= 3L)) / sum(w))
}

# 2025 survey table 80352: desired number by age group and whether she has
# children (provisional).
ef2025_desired <- function(path) {
  d <- read_ine_csv(path)
  d[, .(age_group = Edad, has_kids = `Tiene hijos`, desired = `Número de hijos deseado`, value = Total)]
}

desired_trend <- function(ef85, ef99, ef18, d25) {
  s85 <- ef85[age %in% AGE_18_49, desired_summary(desired_now, weight)][, `:=`(survey = 1985L, comparable = FALSE)]
  s99 <- ef99[age %in% AGE_18_49, desired_summary(desired, weight)][, `:=`(survey = 1999L, comparable = TRUE)]
  s18 <- ef18[age %in% AGE_18_49, desired_summary(desired, weight)][, `:=`(survey = 2018L, comparable = TRUE)]
  t <- d25[has_kids == "Total" & age_group != "50 y más años"]
  tot <- t[desired == "Total", .(age_group, n = value)]
  mn <- t[desired == "Nº medio de hijos deseados", .(age_group, m = value)]
  sh <- function(lbl) t[desired == lbl, sum(value, na.rm = TRUE)] / sum(tot$n)
  s25 <- data.table::data.table(women = NA_integer_, mean_desired = sum(merge(tot, mn)[, n * m]) / sum(tot$n),
                                none = sh("Ninguno"), one = sh("1 hijo"), two = sh("2 hijos"),
                                three_plus = sh("3 y más hijos"), survey = 2025L, comparable = TRUE)
  rbind(s85, s99, s18, s25)[, provisional := survey == 2025L][]
}

# Register target for the 1999 survey (women born 1950-1959, aged 40-49):
# HFD cohort fertility cumulated to mid-1999. Spain-born and all women differ
# little for these birth years.
register_target_1999 <- function(hfd_zip, years = 1940:1959) {
  h <- read_hfd(hfd_zip, "ccfrVH.txt")[Code == "ESP" & Cohort %in% years,
                                         .(birth_year = Cohort, age = Age, ccfr = suppressWarnings(as.numeric(CCFR)))]
  h[age %in% (c(1998L, 1999L) - birth_year) | (age == 45L & 1998L - birth_year >= 45L),
    .(ccf = if (any(age == 45L & 1998L - birth_year >= 45L)) ccfr[age == 45L] else mean(ccfr)), by = birth_year]
}

# Tilted weights for Spain-born women of each birth year, others unchanged.
calibrate_by_year <- function(w, target) {
  w <- data.table::copy(w)[, weight_cal := NA_real_]
  for (y in intersect(unique(w$birth_year), target$birth_year)) {
    idx <- w$birth_year == y & w$born_abroad %in% FALSE & !is.na(w$children)
    tg <- target[birth_year == y, ccf]
    k <- w$children[idx]
    if (sum(idx) > 0 && tg > min(k) && tg < max(k)) w$weight_cal[idx] <- tilt_weights(k, w$weight[idx], tg)$weights
  }
  w[]
}

gap_summary <- function(d, wcol) {
  d <- d[!is.na(desired) & !is.na(children)]
  w <- d[[wcol]]
  data.table::data.table(women = nrow(d), mean_desired = sum(w * d$desired) / sum(w),
                         mean_children = sum(w * d$children) / sum(w),
                         fewer = sum(w * (d$children < d$desired)) / sum(w),
                         same = sum(w * (d$children == d$desired)) / sum(w),
                         more = sum(w * (d$children > d$desired)) / sum(w))[, gap := mean_desired - mean_children][]
}

# Gap at 40-49 by survey: all women unadjusted (Observed), and Spain-born
# women with unadjusted and calibrated weights (the calibrated one Modelled).
# 2025 comes from the provisional tables (means only; INE's children count
# includes the partner's).
gap_40 <- function(ef99c, ef18c, d25, ef25_kids) {
  one <- function(w, survey) {
    a <- w[age %in% 40:49]
    rbind(gap_summary(a, "weight")[, `:=`(women_group = "all", version = "survey")],
          gap_summary(a[born_abroad %in% FALSE], "weight")[, `:=`(women_group = "spain_born", version = "survey")],
          gap_summary(a[born_abroad %in% FALSE & !is.na(weight_cal)], "weight_cal")[, `:=`(women_group = "spain_born", version = "calibrated")])[, survey := survey]
  }
  t <- d25[has_kids == "Total" & age_group %in% c("De 40 a 44 años", "De 45 a 49 años")]
  n <- t[desired == "Total", .(age_group, n = value)]
  md <- t[desired == "Nº medio de hijos deseados", .(age_group, md = value)]
  mk <- unique(ef25_kids[age_group %in% n$age_group, .(age_group, mk = mean_kids)])
  x <- Reduce(merge, list(n, md, mk))
  s25 <- data.table::data.table(women = NA_integer_, mean_desired = sum(x$n * x$md) / sum(x$n),
                                mean_children = sum(x$n * x$mk) / sum(x$n), fewer = NA_real_, same = NA_real_,
                                more = NA_real_)[, `:=`(gap = mean_desired - mean_children, women_group = "all",
                                                        version = "tables", survey = 2025L)]
  rbind(one(ef99c, 1999L), one(ef18c, 2018L), s25)[, status := data.table::fifelse(version == "calibrated", "modelled", "observed")][]
}

# Outlook under 40 (2018): desired minus (children so far + intended). Women
# who intend a child only after the next three years were not asked how many;
# they count as intending one.
outlook_under40 <- function(ef18) {
  d <- ef18[age %in% 18:39 & !is.na(desired) & !is.na(children)]
  d[, intended := data.table::fcase(intend_3y %in% TRUE, data.table::fifelse(is.na(n_intended), 1L, n_intended),
                                    intend_later %in% TRUE, 1L, default = 0L)]
  d[, expected := children + intended]
  d[, age_group := survey_age_group(age)]
  d[, .(women = .N, mean_desired = weighted.mean(desired, weight), mean_expected = weighted.mean(expected, weight),
        gap = weighted.mean(desired - expected, weight),
        fewer = weighted.mean(expected < desired, weight)), by = age_group][order(age_group)]
}

# Reasons, mapped to the site's categories (METHODOLOGY §7). Job situation is
# counted under Work-life, as INE groups it in its 2025 tables.
REASONS_GAP_2018 <- c(`1` = "Still intends", `2` = "Partner", `3` = "Work-life", `4` = "Preference",
                      `5` = "Health and age", `6` = "Other", `7` = "Health and age", `8` = "Preference",
                      `9` = "Health and age", `10` = "Work-life", `11` = "Money", `12` = "Housing",
                      `13` = "Work-life", `14` = "Work-life", `15` = "Work-life", `16` = "Health and age",
                      `17` = "Preference", `18` = "Preference", `19` = "Partner", `20` = "Partner",
                      `21` = "Other", `22` = "Other", `23` = "Other", `24` = "Partner", `25` = "Other")
REASONS_2025 <- c("Demasiada edad para tener más hijos" = "Health and age", "Otros motivos" = "Other",
                  "Por razones de salud" = "Health and age", "Por razones económicas" = "Money",
                  "Por razones laborales o de conciliación de la vida familiar y laboral" = "Work-life",
                  "Porque no he tenido una pareja adecuada" = "Partner",
                  "Porque todavía quiero tener más hijos" = "Still intends")

# Main reason among women 40-49 who had fewer children than they wanted.
gap_reasons <- function(ef18c, reasons25_path) {
  d <- ef18c[age %in% 40:49 & !is.na(desired) & !is.na(children) & children < desired & !is.na(reason_gap)]
  d[, category := REASONS_GAP_2018[as.character(reason_gap)]]
  r18 <- d[, .(women = .N, w = sum(weight)), by = category][, `:=`(share = w / sum(w), survey = 2018L)]
  t <- read_ine_csv(reasons25_path)
  t <- t[Edad %in% c("De 40 a 44 años", "De 45 a 49 años") & Motivo != "Total"]
  t[, category := REASONS_2025[Motivo]]
  r25 <- t[, .(women = NA_integer_, w = sum(Total, na.rm = TRUE)), by = category][, `:=`(share = w / sum(w), survey = 2025L)]
  rbind(r18, r25)[, w := NULL][order(survey, -share)]
}
